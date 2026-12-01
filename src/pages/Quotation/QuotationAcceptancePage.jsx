import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "../../redux/actions/authActions";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Building2,
  Mail,
  Phone,
  MapPin,
  Package,
  CreditCard,
  Truck,
  ArrowRight,
  MessageCircle,
  AlertCircle,
  Receipt,
  Check,
  ChevronRight,
  Download,
  Share2,
  RefreshCw,
  Info,
  UserCheck,
  Sparkles,
  LogIn,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  fetchPublicQuotation,
  respondPublicQuotation,
  createRazorpayOrderForQuotation,
  verifyPaymentAndCreateOrder,
  acceptOfflineQuotation,
} from "../../api/quotationService";
import { loadRazorpayScript, getRazorpayKey } from "../../api/paymentApi";

export default function QuotationAcceptancePage() {
  const { quotationId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [quotation, setQuotation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Acceptance & Checkout state
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);

  // Customer Shipping & Billing Form
  const [shippingForm, setShippingForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    gstin: "",
    notes: "",
  });

  // Handle 1-click Quick Sign In using quotation token
  const handleQuickSignIn = async (tokenToUse) => {
    if (!tokenToUse) return;
    try {
      localStorage.setItem("token", tokenToUse);
      const profile = await dispatch(loadUser());
      if (profile) {
        toast.success(`Welcome, ${profile.name || "back"}! You are securely signed in. 🎉`);
        setShippingForm((prev) => ({
          ...prev,
          fullName: prev.fullName || profile.name || "",
          email: prev.email || profile.email || "",
          phone: prev.phone || profile.phone || "",
        }));
      }
    } catch (err) {
      console.warn("Manual quick sign-in failed:", err);
      toast.error("Could not sign in automatically. Please log in manually.");
    }
  };

  // Auto-login if auth_token / token query parameter is present in URL
  useEffect(() => {
    const urlToken = searchParams.get("auth_token") || searchParams.get("token");
    if (urlToken && urlToken !== "undefined" && urlToken !== "null") {
      const stored = localStorage.getItem("token");
      if (stored !== urlToken || !isAuthenticated) {
        localStorage.setItem("token", urlToken);
        dispatch(loadUser())
          .then((profile) => {
            if (profile) {
              toast.success(`Welcome, ${profile.name || "Customer"}! Automatically signed in. 👋`);
            }
          })
          .catch((err) => {
            console.warn("Auto-login error from URL token:", err);
          });
      }
    }
  }, [searchParams, dispatch, isAuthenticated]);

  // Keep shipping details in sync with authenticated user
  useEffect(() => {
    if (user) {
      setShippingForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  // Load quotation data
  const loadQuotation = async () => {
    if (!quotationId) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetchPublicQuotation(quotationId);
      if (res && res.data) {
        setQuotation(res.data);

        // Pre-fill shipping form from customerDetails and user
        const cust = res.data.customerDetails || {};
        setShippingForm((prev) => ({
          ...prev,
          fullName: prev.fullName || user?.name || cust.contactPerson || "",
          phone: prev.phone || user?.phone || cust.phone || "",
          email: prev.email || user?.email || cust.email || "",
          city: prev.city || cust.deliveryCity || "",
          postalCode: prev.postalCode || cust.deliveryPincode || "",
          gstin: prev.gstin || cust.gstin || "",
        }));

        // Seamless auto-login if token provided in response and user not yet logged in
        const autoToken = res.data.autoLoginToken || res.data.authToken;
        if (autoToken && (!localStorage.getItem("token") || !isAuthenticated)) {
          localStorage.setItem("token", autoToken);
          dispatch(loadUser())
            .then((prof) => {
              if (prof) {
                toast.success(`Signed in as ${prof.name || prof.email} via verified quotation link.`);
              }
            })
            .catch(() => {});
        }

        if (res.data.order && res.data.status === "Accepted") {
          setOrderSuccessData({
            orderNumber: res.data.orderNumber || res.data.order?.orderNumber,
            totalPrice: res.data.grandTotal,
          });
        }
      } else {
        setLoadError("Could not find quotation details.");
      }
    } catch (err) {
      console.error("Failed to load public quotation:", err);
      setLoadError(
        err.response?.data?.message ||
          "Quotation not found or link has expired. Please verify your reference number.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuotation();
  }, [quotationId]);

  // Calculations
  const calc = useMemo(() => {
    if (!quotation)
      return {
        unitPrice: 0,
        subtotal: 0,
        freight: 0,
        branding: 0,
        gstAmount: 0,
        grandTotal: 0,
      };
    const unitPrice = Number(quotation.quotedUnitPrice) || 0;
    const qty = Number(quotation.quantity) || 1;
    const subtotal = Number(quotation.subtotal) || unitPrice * qty;
    const freight = Number(quotation.freightCharges) || 0;
    const branding = Number(quotation.brandingFee) || 0;
    const gstAmount = Number(quotation.gstAmount) || 0;
    const grandTotal =
      Number(quotation.grandTotal) || subtotal + freight + branding + gstAmount;

    return {
      unitPrice,
      qty,
      subtotal,
      freight,
      branding,
      gstAmount,
      grandTotal,
    };
  }, [quotation]);

  const brandName =
    quotation?.business?.name ||
    quotation?.business?.displayName ||
    quotation?.vendor?.storeName ||
    quotation?.vendor?.name ||
    "ILUMAA ENTERPRISE";

  const sellerPhone =
    quotation?.business?.phone || quotation?.vendor?.phone || "";

  const sellerEmail =
    quotation?.business?.email || quotation?.vendor?.email || "b2b@ilumaa.com";

  // WhatsApp click to chat URL for negotiations or questions
  const whatsappInquireUrl = useMemo(() => {
    const cleanPhone = String(sellerPhone).replace(/\D/g, "");
    const waNum = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const text = encodeURIComponent(
      `Hello ${brandName}, I am reviewing quotation #${quotation?.quotationNumber || quotationId} for ${quotation?.quantity}x ${quotation?.product?.name}. I have a question regarding the terms.`,
    );
    return waNum
      ? `https://wa.me/${waNum}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }, [sellerPhone, brandName, quotation, quotationId]);

  // Handle Online Payment via Razorpay
  const handleProceedToRazorpay = async () => {
    if (!shippingForm.fullName.trim()) {
      toast.error("Please enter your contact / recipient name");
      setShowAddressForm(true);
      return;
    }
    if (!shippingForm.phone.trim()) {
      toast.error("Please enter a valid phone number for dispatch updates");
      setShowAddressForm(true);
      return;
    }
    if (
      !shippingForm.street.trim() ||
      !shippingForm.city.trim() ||
      !shippingForm.postalCode.trim()
    ) {
      toast.error("Please complete the delivery address fields");
      setShowAddressForm(true);
      return;
    }

    setIsProcessingPayment(true);
    try {
      // 1. Ensure Razorpay Checkout SDK is loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        toast.error(
          "Failed to load Razorpay payment gateway. Please check your internet connection.",
        );
        setIsProcessingPayment(false);
        return;
      }

      // 2. Create Razorpay order on backend
      const rzpRes = await createRazorpayOrderForQuotation(
        quotation.quotationNumber || quotationId,
        {
          shippingAddress: shippingForm,
        },
      );

      if (!rzpRes || !rzpRes.razorpayOrderId) {
        throw new Error(rzpRes?.message || "Failed to initiate payment order");
      }

      const keyId = rzpRes.key || (await getRazorpayKey());

      // 3. Open Razorpay Checkout modal
      const options = {
        key: keyId,
        amount: rzpRes.amount,
        currency: rzpRes.currency || "INR",
        name: brandName,
        description: `B2B Order for Quotation #${quotation.quotationNumber}`,
        image: quotation.product?.image || undefined,
        order_id: rzpRes.razorpayOrderId,
        prefill: {
          name: shippingForm.fullName,
          email: shippingForm.email,
          contact: shippingForm.phone,
        },
        notes: {
          quotationNumber: quotation.quotationNumber,
          rfqId: quotation.rfqId,
          companyName: quotation.customerDetails?.companyName || "",
        },
        theme: {
          color: "#004AC6",
        },
        handler: async function (response) {
          try {
            toast.loading("Verifying payment and creating your order...", {
              id: "rzp-verify",
            });
            const verifyRes = await verifyPaymentAndCreateOrder(
              quotation.quotationNumber || quotationId,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                shippingAddress: shippingForm,
              },
            );

            toast.success("Payment verified! Your order has been placed! 🎉", {
              id: "rzp-verify",
            });
            setOrderSuccessData({
              orderNumber: verifyRes?.data?.orderNumber || "CONFIRMED",
              totalPrice: calc.grandTotal,
            });
            await loadQuotation();
          } catch (verifyErr) {
            console.error("Payment verification failed:", verifyErr);
            toast.error(
              verifyErr.response?.data?.message ||
                "Payment verification failed. Please contact support.",
              {
                id: "rzp-verify",
              },
            );
          } finally {
            setIsProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessingPayment(false);
            toast.info("Payment checkout cancelled.");
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setIsProcessingPayment(false);
      });
      razorpayInstance.open();
    } catch (err) {
      console.error("Razorpay initiation error:", err);
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to start payment checkout",
      );
      setIsProcessingPayment(false);
    }
  };

  // Handle Proforma Invoice / Net Terms Offline Acceptance
  const handleAcceptOffline = async () => {
    if (
      !shippingForm.fullName.trim() ||
      !shippingForm.phone.trim() ||
      !shippingForm.city.trim()
    ) {
      toast.error("Please provide your delivery details first");
      setShowAddressForm(true);
      return;
    }

    setIsProcessingPayment(true);
    try {
      const res = await acceptOfflineQuotation(
        quotation.quotationNumber || quotationId,
        {
          shippingAddress: shippingForm,
        },
      );

      toast.success(
        res?.message || "Quotation accepted! Proforma invoice generated.",
      );
      setOrderSuccessData({
        orderNumber: res?.data?.orderNumber || "PROFORMA-INVOICE",
        totalPrice: calc.grandTotal,
        isOffline: true,
      });
      await loadQuotation();
    } catch (err) {
      console.error("Failed to accept offline quotation:", err);
      toast.error(
        err.response?.data?.message || "Failed to process quotation acceptance",
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Handle Decline / Reject Quotation
  const handleConfirmReject = async (e) => {
    e?.preventDefault();
    setIsRejecting(true);
    try {
      await respondPublicQuotation(quotation.quotationNumber || quotationId, {
        action: "reject",
        reason: rejectReason || "Declined by buyer",
      });
      toast.success("Quotation has been declined.");
      setIsRejectModalOpen(false);
      await loadQuotation();
    } catch (err) {
      console.error("Failed to reject quotation:", err);
      toast.error(err.response?.data?.message || "Failed to decline quotation");
    } finally {
      setIsRejecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 bg-slate-50">
        <RefreshCw size={36} className="text-[#004AC6] animate-spin mb-4" />
        <h2 className="text-lg font-black text-slate-800">
          Retrieving Official Quotation...
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Verifying cryptographic reference & live pricing
        </p>
      </div>
    );
  }

  if (loadError || !quotation) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="w-16 h-16 rounded-3xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-black text-slate-900">
          Quotation Unavailable
        </h2>
        <p className="text-sm text-slate-500 max-w-md text-center mt-2">
          {loadError}
        </p>
        <div className="flex gap-3 mt-6">
          <Link
            to="/products"
            className="px-5 py-2.5 rounded-xl bg-[#004AC6] text-white text-xs font-bold shadow-md hover:bg-blue-700 transition"
          >
            Explore Corporate Products
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isAccepted = quotation.status === "Accepted";
  const isRejected = quotation.status === "Rejected";
  const isExpired = quotation.isExpired;

  return (
    <div className="min-h-screen bg-slate-50/70 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* ========================================================
            SUCCESS BANNER (WHEN ORDER IS ALREADY PLACED)
        ========================================================= */}
        {orderSuccessData && (
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5 animate-in fade-in duration-300">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white shrink-0">
                <CheckCircle2 size={32} />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-emerald-100 text-[10px] font-black uppercase tracking-wider inline-block">
                  Quotation Confirmed & Order Created
                </span>
                <h2 className="text-xl font-black mt-1">
                  Official Order #{orderSuccessData.orderNumber}
                </h2>
                <p className="text-xs text-emerald-100/90 mt-0.5 font-medium">
                  Amount: ₹
                  {(Number(orderSuccessData.totalPrice) || 0).toLocaleString(
                    "en-IN",
                  )}{" "}
                  • Manufacturing & dispatch in progress.
                </p>
              </div>
            </div>
            <Link
              to={`/track-order/${orderSuccessData.orderNumber}`}
              className="px-5 py-3 rounded-2xl bg-white text-emerald-800 font-black text-xs shadow-md hover:bg-emerald-50 transition shrink-0"
            >
              Track Order Status
            </Link>
          </div>
        )}

        {/* Status Alerts for Rejected / Expired */}
        {isRejected && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-3">
            <XCircle size={20} className="shrink-0 text-red-600" />
            <div className="text-xs">
              <strong>This quotation was declined.</strong>
              {quotation.rejectedReason && (
                <span className="block text-red-600 mt-0.5">
                  Reason: {quotation.rejectedReason}
                </span>
              )}
            </div>
          </div>
        )}

        {isExpired && !isAccepted && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3">
            <Clock size={20} className="shrink-0 text-amber-600" />
            <div className="text-xs">
              <strong>This quotation has expired.</strong> The price quote was
              valid until{" "}
              {new Date(quotation.validUntil).toLocaleDateString("en-IN")}.
              Please contact {brandName} for an updated revision.
            </div>
          </div>
        )}

        {/* User Authentication Status Banner */}
        {isAuthenticated && user ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                <UserCheck size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-sm">Signed In as Buyer</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                    Account Synced
                  </span>
                </div>
                <p className="text-slate-600 text-xs mt-0.5">
                  Authenticated as <strong>{user.name || user.email}</strong> ({user.email}). Any order created will automatically be tied to your corporate account.
                </p>
              </div>
            </div>
            <span className="text-emerald-700 text-xs font-bold self-start sm:self-auto shrink-0 px-3 py-1 bg-emerald-100/60 rounded-lg">
              ✓ Ready for Checkout
            </span>
          </div>
        ) : quotation.autoLoginToken ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-indigo-950 text-sm">1-Click Easy Sign In Available</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-300">
                    Verified Customer
                  </span>
                </div>
                <p className="text-slate-600 text-xs mt-0.5">
                  Link order to <strong>{quotation.customerDetails?.contactPerson || quotation.customerDetails?.email}</strong> ({quotation.customerDetails?.email}). Click to authenticate with your verified quotation key.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleQuickSignIn(quotation.autoLoginToken)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition cursor-pointer self-start sm:self-auto shrink-0"
            >
              <LogIn size={14} />
              <span>1-Click Sign In</span>
            </button>
          </div>
        ) : null}

        {/* ========================================================
            EXECUTIVE PROFORMA HEADER CARD
        ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-blue-50 text-[#004AC6] text-[11px] font-black uppercase tracking-wider border border-blue-200/60">
                  Official B2B Proforma Quotation
                </span>
                {isAccepted ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                    Accepted & Confirmed
                  </span>
                ) : isRejected ? (
                  <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-[11px] font-black">
                    Declined
                  </span>
                ) : isExpired ? (
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-black">
                    Expired
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-black">
                    Awaiting Customer Approval
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {brandName}
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Verified Manufacturer & Corporate Bulk Supplier
              </p>
            </div>

            <div className="text-left sm:text-right p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 shrink-0">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">
                Quote Reference
              </span>
              <span className="text-base font-black text-slate-900 block mt-0.5">
                {quotation.quotationNumber}
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                Inquiry Ref: {quotation.rfqId}
              </span>
            </div>
          </div>

          {/* Client & Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2 p-4 rounded-2xl bg-slate-50/70 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">
                Billed To (Client Entity):
              </span>
              <h3 className="font-extrabold text-sm text-slate-900">
                {quotation.customerDetails?.companyName ||
                  "Valued Enterprise Client"}
              </h3>
              <div className="text-slate-600 space-y-1">
                <p>
                  Attn:{" "}
                  <strong>
                    {quotation.customerDetails?.contactPerson ||
                      "Procurement Manager"}
                  </strong>
                </p>
                {quotation.customerDetails?.email && (
                  <p>Email: {quotation.customerDetails.email}</p>
                )}
                {quotation.customerDetails?.phone && (
                  <p>Phone: {quotation.customerDetails.phone}</p>
                )}
                {quotation.customerDetails?.deliveryCity && (
                  <p>
                    Destination: {quotation.customerDetails.deliveryCity} (
                    {quotation.customerDetails?.deliveryPincode})
                  </p>
                )}
                {quotation.customerDetails?.gstin && (
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-black text-slate-800">
                    GSTIN: {quotation.customerDetails.gstin}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-slate-50/70 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">
                Commercial Terms:
              </span>
              <div className="space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Issued On:</span>
                  <span className="font-bold">
                    {new Date(quotation.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Valid Until:</span>
                  <span className="font-bold text-[#004AC6]">
                    {quotation.validUntil
                      ? new Date(quotation.validUntil).toLocaleDateString(
                          "en-IN",
                        )
                      : `${quotation.validityDays} Days`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Terms:</span>
                  <span className="font-bold">
                    {quotation.paymentTerms || "50% Advance & 50% on Dispatch"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Seller Contact:</span>
                  <span className="font-semibold">{sellerEmail}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================
              ITEMIZED PRODUCT TABLE
          ========================================================= */}
          <div>
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
              Itemized Quotation
            </h3>
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Product Specification</th>
                    <th className="py-3 px-4 text-center">Volume</th>
                    <th className="py-3 px-4 text-right">Quoted Unit Rate</th>
                    <th className="py-3 px-4 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  <tr>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        {quotation.product?.image && (
                          <img
                            src={quotation.product.image}
                            alt={quotation.product?.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div>
                          <h4 className="font-extrabold text-slate-900">
                            {quotation.product?.name ||
                              "Corporate Custom Merchandise"}
                          </h4>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            Verified Factory Manufacturing & Packaging
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center font-extrabold text-slate-900">
                      {calc.qty} Pcs
                    </td>
                    <td className="py-4 px-4 text-right font-extrabold text-slate-900">
                      ₹{calc.unitPrice.toLocaleString("en-IN")}/pc
                    </td>
                    <td className="py-4 px-4 text-right font-black text-slate-900">
                      ₹{calc.subtotal.toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ========================================================
              FINANCIAL COST SUMMARY BREAKDOWN
          ========================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              {quotation.remarks && (
                <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200/60 text-xs text-blue-900">
                  <span className="font-black text-[11px] block uppercase tracking-wider mb-1">
                    Manufacturer Notes:
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {quotation.remarks}
                  </p>
                </div>
              )}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-emerald-600 shrink-0" />
                <span>
                  GST ITC Claimable Invoice with manufacturer signature provided
                  on dispatch.
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2.5 text-xs shadow-md">
              <div className="flex justify-between text-slate-300">
                <span>Items Subtotal:</span>
                <span className="font-bold">
                  ₹{calc.subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              {calc.branding > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Custom Logo Embossing / Branding:</span>
                  <span className="font-bold">
                    ₹{calc.branding.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>Insured Freight & Logistics:</span>
                <span className="font-bold text-emerald-400">
                  {calc.freight > 0
                    ? `₹${calc.freight.toLocaleString("en-IN")}`
                    : "Complimentary"}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Applicable GST ({quotation.gstPercent || 18}%):</span>
                <span className="font-bold">
                  ₹{calc.gstAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="pt-3 border-t border-slate-700 flex justify-between font-black text-base text-emerald-400">
                <span>Total Quotation Payable:</span>
                <span>₹{calc.grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* ========================================================
              SHIPPING ADDRESS & INVOICING FORM
          ========================================================= */}
          {!isAccepted && !isRejected && (
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Truck size={18} className="text-[#004AC6]" />
                  <h3 className="font-extrabold text-sm text-slate-900">
                    Delivery Location & Billing Info
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="text-xs text-[#004AC6] font-bold hover:underline cursor-pointer"
                >
                  {showAddressForm ? "Hide Form" : "Edit / Verify Address"}
                </button>
              </div>

              {showAddressForm ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs animate-in fade-in duration-150">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Contact / Attention Person *
                    </label>
                    <input
                      type="text"
                      value={shippingForm.fullName}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          fullName: e.target.value,
                        })
                      }
                      placeholder="e.g. John Doe"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Mobile Number (For Courier Tracking) *
                    </label>
                    <input
                      type="text"
                      value={shippingForm.phone}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="e.g. 9876543210"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Invoice Email Address *
                    </label>
                    <input
                      type="email"
                      value={shippingForm.email}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          email: e.target.value,
                        })
                      }
                      placeholder="e.g. procurement@company.com"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      GSTIN Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={shippingForm.gstin}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          gstin: e.target.value,
                        })
                      }
                      placeholder="e.g. 27ABCDE1234F1Z5"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500 uppercase"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Delivery Street Address *
                    </label>
                    <input
                      type="text"
                      value={shippingForm.street}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          street: e.target.value,
                        })
                      }
                      placeholder="e.g. Unit 402, Trade World, Senapati Bapat Marg"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={shippingForm.city}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          city: e.target.value,
                        })
                      }
                      placeholder="e.g. Mumbai"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      value={shippingForm.postalCode}
                      onChange={(e) =>
                        setShippingForm({
                          ...shippingForm,
                          postalCode: e.target.value,
                        })
                      }
                      placeholder="e.g. 400013"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                  <div>
                    <strong>
                      {shippingForm.fullName ||
                        quotation.customerDetails?.contactPerson}
                    </strong>{" "}
                    • {shippingForm.phone || quotation.customerDetails?.phone} •{" "}
                    {shippingForm.city ||
                      quotation.customerDetails?.deliveryCity}{" "}
                    (
                    {shippingForm.postalCode ||
                      quotation.customerDetails?.deliveryPincode}
                    )
                  </div>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check size={14} /> Ready
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              ACTION BUTTONS: ACCEPT & PAY, PROFORMA, DECLINE
          ========================================================= */}
          {!isAccepted && !isRejected && !isExpired && (
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <a
                  href={whatsappInquireUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition border border-emerald-200"
                >
                  <MessageCircle size={15} />
                  <span>Negotiate on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition cursor-pointer"
                >
                  Decline Quote
                </button>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleAcceptOffline}
                  disabled={isProcessingPayment}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  title="Accept quotation with bank transfer & proforma invoice"
                >
                  Request Proforma Invoice
                </button>

                <button
                  type="button"
                  onClick={handleProceedToRazorpay}
                  disabled={isProcessingPayment}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#004AC6] hover:bg-blue-700 text-white text-xs font-black transition shadow-lg shadow-blue-600/20 cursor-pointer disabled:opacity-50"
                >
                  {isProcessingPayment ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>Opening Secure Checkout...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard size={15} />
                      <span>
                        Accept & Pay ₹{calc.grandTotal.toLocaleString("en-IN")}{" "}
                        via Razorpay
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          DECLINE / REJECT CONFIRMATION MODAL
      ========================================================= */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5 text-slate-900">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                  <XCircle size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Decline Quotation
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {quotation.quotationNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRejectModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to decline this formal quotation? The
              manufacturer will be notified.
            </p>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Reason for declining (Optional)
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Budget constraints, found another supplier, or project postponed."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsRejectModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
              >
                Keep Active
              </button>
              <button
                type="submit"
                disabled={isRejecting}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-md shadow-red-500/20 disabled:opacity-50"
              >
                {isRejecting ? "Declining..." : "Confirm Decline"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
