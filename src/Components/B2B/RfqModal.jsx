import React, { useState, useEffect } from "react";
import {
  X,
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  Package,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Printer,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Clock,
  MapPin,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";
import { generateRfqId, saveRfqToHistory } from "./rfqUtils";
import { submitRfq } from "../../api/rfqService";

export default function RfqModal({
  isOpen,
  onClose,
  product,
  selectedQuantity = 10,
  unitPrice = 0,
  basePrice = 0,
  discountPercent = 0,
}) {
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    gstin: "",
    quantity: selectedQuantity,
    targetPrice: "",
    urgency: "standard", // urgent | standard | planned | flexible
    brandingNeeds: [],
    deliveryPincode: "",
    deliveryCity: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRfq, setSubmittedRfq] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // Sync incoming selectedQuantity
  useEffect(() => {
    if (selectedQuantity) {
      setFormData((prev) => ({
        ...prev,
        quantity: Math.max(product?.moq || 10, selectedQuantity),
      }));
    }
  }, [selectedQuantity, product]);

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setSubmittedRfq(null);
      setErrors({});
      setCopiedId(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentQty = Math.max(1, Number(formData.quantity) || 1);
  const safeUnitPrice = Number(unitPrice) || Number(basePrice) || 0;
  const safeBasePrice = Number(basePrice) || 0;
  const activeUnitPrice = safeUnitPrice > 0 ? safeUnitPrice : safeBasePrice;
  const estimatedSubtotal = activeUnitPrice * currentQty;
  const estimatedSavings = Math.max(
    0,
    (safeBasePrice - activeUnitPrice) * currentQty,
  );
  const estimatedGst = Math.round(estimatedSubtotal * 0.18);
  const estimatedTotal = estimatedSubtotal + estimatedGst;

  const brandingOptions = [
    { id: "logo", label: "Custom Logo Printing / Laser Engraving" },
    { id: "box", label: "Custom Corporate Gift Packaging Box" },
    { id: "card", label: "Branded Greeting Card & Sleeve" },
    { id: "sample", label: "Paid Sample Piece Before Full Run" },
  ];

  const handleCheckboxToggle = (id) => {
    setFormData((prev) => {
      const exists = prev.brandingNeeds.includes(id);
      return {
        ...prev,
        brandingNeeds: exists
          ? prev.brandingNeeds.filter((b) => b !== id)
          : [...prev.brandingNeeds, id],
      };
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.companyName.trim()) {
      newErrors.companyName = "Company or Organization name is required";
    }
    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = "Contact person name is required";
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      newErrors.email = "Please enter a valid official email address";
    }
    const cleanPhone = formData.phone.trim().replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }
    if (!formData.quantity || Number(formData.quantity) < (product?.moq || 5)) {
      newErrors.quantity = `Quantity must be at least the MOQ (${product?.moq || 10} units)`;
    }
    if (formData.gstin.trim() && formData.gstin.trim().length !== 15) {
      newErrors.gstin =
        "GSTIN should be 15 alphanumeric characters (or leave empty)";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill in all required fields accurately.");
      return;
    }

    setIsSubmitting(true);
    const generatedId = generateRfqId();
    const rfqPayload = {
      rfqId: generatedId,
      business: product?.business?._id || product?.business || null,
      vendor: product?.vendor?._id || product?.vendor || null,
      product: {
        id: product?._id || product?.id,
        name: product?.name || "Product",
        sku: product?.sku || "",
        image: product?.images?.[0]?.url || product?.image,
        basePrice,
        unitPrice: activeUnitPrice,
        discountPercent,
        business: product?.business?._id || product?.business || null,
        vendor: product?.vendor?._id || product?.vendor || null,
      },
      ...formData,
      quantity: currentQty,
      estimatedTotal,
      estimatedSavings,
    };

    try {
      const res = await submitRfq(rfqPayload);
      const savedDoc = {
        ...rfqPayload,
        ...(res?.data || {}),
        estimatedTotal,
        estimatedSavings,
        status: res?.data?.status || "Pending Review",
        createdAt: res?.data?.createdAt || new Date().toISOString(),
      };
      saveRfqToHistory(savedDoc);
      setSubmittedRfq(savedDoc);
      toast.success(
        `Quotation ${savedDoc.rfqId || generatedId} submitted successfully!`,
      );
    } catch (err) {
      console.error("RFQ submit error:", err);
      saveRfqToHistory(rfqPayload);
      setSubmittedRfq({
        ...rfqPayload,
        estimatedTotal,
        estimatedSavings,
        status: "Pending Review",
        createdAt: new Date().toISOString(),
      });
      toast.success(`Quotation ${generatedId} recorded!`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!submittedRfq?.rfqId) return;
    navigator.clipboard.writeText(submittedRfq.rfqId);
    setCopiedId(true);
    toast.success("Quotation ID copied to clipboard!");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                Request for Quotation (RFQ)
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  B2B Wholesale
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Get custom manufacturer rates, branded packaging & GST invoicing
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-7 space-y-6">
          {/* Success Screen State */}
          {submittedRfq ? (
            <div className="py-6 space-y-6 text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 size={36} strokeWidth={2.3} />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Quotation Request Received
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  Thank You, {submittedRfq.contactPerson}!
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Your B2B custom inquiry for{" "}
                  <strong className="text-slate-800">
                    {submittedRfq.product.name}
                  </strong>{" "}
                  has been routed directly to our wholesale sales team.
                </p>
              </div>

              {/* Quotation ID Badge Box */}
              <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Quotation Reference No:
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {copiedId ? (
                      <>
                        <Check size={13} className="text-emerald-600" />
                        <span className="text-emerald-600">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy ID</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-lg font-black text-slate-900 tracking-wider font-mono">
                  {submittedRfq.rfqId}
                </p>

                <div className="border-t border-slate-200/80 pt-2.5 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Company:
                    </span>
                    <span className="font-bold text-slate-800 truncate block">
                      {submittedRfq.companyName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Requested Qty:
                    </span>
                    <span className="font-bold text-slate-800">
                      {submittedRfq.quantity} Units
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Est. Wholesale Value:
                    </span>
                    <span className="font-bold text-emerald-600">
                      ₹
                      {(
                        Number(
                          submittedRfq?.estimatedTotal ||
                            submittedRfq?.quotation?.grandTotal ||
                            estimatedTotal,
                        ) || 0
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Timeline:
                    </span>
                    <span className="font-bold text-slate-800 capitalize">
                      {submittedRfq.urgency}
                    </span>
                  </div>
                </div>
              </div>

              {/* SLA Notice */}
              <div className="max-w-md mx-auto p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 flex items-start gap-3 text-left">
                <Clock size={18} className="text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-900">
                  <strong className="block font-bold">
                    Fast SLA Response Guaranteed:
                  </strong>
                  Our dedicated corporate relationship officer will call or
                  email you within <strong>2 to 4 business hours</strong> with
                  the formal proforma invoice and sample catalog.
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittedRfq(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  Submit Another
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                >
                  Done & Return to Product
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Product Reference Strip */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      product?.images?.[0]?.url ||
                      product?.image ||
                      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                    }
                    alt={product?.name}
                    className="w-12 h-12 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                      Target Product
                    </span>
                    <h4 className="text-xs font-black text-slate-900 truncate">
                      {product?.name}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Standard Retail: ₹
                      {(Number(basePrice) || 0).toLocaleString("en-IN")} • MOQ:{" "}
                      {product?.moq || 10} units
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Wholesale Tier Rate
                  </span>
                  <span className="text-sm font-black text-emerald-600">
                    ₹{(Number(activeUnitPrice) || 0).toLocaleString("en-IN")}/pc
                  </span>
                </div>
              </div>

              {/* Form Grid Section 1: Business & Contact Info */}
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Building2 size={15} className="text-blue-600" />
                  1. Company & Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Company / Organization Name{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2
                        size={15}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder="e.g. Nexus Corp Ltd / Studio One"
                        value={formData.companyName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            companyName: e.target.value,
                          })
                        }
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs outline-none transition ${
                          errors.companyName
                            ? "border-rose-400 bg-rose-50/50"
                            : "border-slate-200 focus:border-blue-600 bg-white"
                        }`}
                      />
                    </div>
                    {errors.companyName && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.companyName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Contact Person Name{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User
                        size={15}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder="e.g. Rajesh Sharma"
                        value={formData.contactPerson}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contactPerson: e.target.value,
                          })
                        }
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs outline-none transition ${
                          errors.contactPerson
                            ? "border-rose-400 bg-rose-50/50"
                            : "border-slate-200 focus:border-blue-600 bg-white"
                        }`}
                      />
                    </div>
                    {errors.contactPerson && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.contactPerson}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Official Email Address{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        size={15}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        type="email"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs outline-none transition ${
                          errors.email
                            ? "border-rose-400 bg-rose-50/50"
                            : "border-slate-200 focus:border-blue-600 bg-white"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Contact Phone / WhatsApp{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        type="tel"
                        maxLength={13}
                        placeholder="+91 9876543210"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs outline-none transition ${
                          errors.phone
                            ? "border-rose-400 bg-rose-50/50"
                            : "border-slate-200 focus:border-blue-600 bg-white"
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>
                        GSTIN Number (Optional - For Business ITC Benefit)
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        15 Alphanumeric characters
                      </span>
                    </label>
                    <div className="relative">
                      <Tag
                        size={15}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        type="text"
                        maxLength={15}
                        placeholder="e.g. 09ABCDE1234F1Z5"
                        value={formData.gstin}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            gstin: e.target.value.toUpperCase(),
                          })
                        }
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs outline-none uppercase font-mono transition ${
                          errors.gstin
                            ? "border-rose-400 bg-rose-50/50"
                            : "border-slate-200 focus:border-blue-600 bg-white"
                        }`}
                      />
                    </div>
                    {errors.gstin && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.gstin}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Grid Section 2: Order Specifications & Customization */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Package size={15} className="text-blue-600" />
                  2. Order Volume & Specifications
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Required Quantity (Pcs){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={product?.moq || 5}
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          quantity: Math.max(
                            1,
                            parseInt(e.target.value, 10) || 1,
                          ),
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs font-bold outline-none"
                    />
                    {errors.quantity && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {errors.quantity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Target Budget (₹/Unit, Opt)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 450"
                      value={formData.targetPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          targetPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Timeline / Urgency
                    </label>
                    <select
                      value={formData.urgency}
                      onChange={(e) =>
                        setFormData({ ...formData, urgency: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs outline-none cursor-pointer"
                    >
                      <option value="urgent">⚡ Urgent (Within 5 Days)</option>
                      <option value="standard">
                        📦 Standard (1 - 2 Weeks)
                      </option>
                      <option value="planned">
                        🗓️ Planned (Within 30 Days)
                      </option>
                      <option value="flexible">
                        🔄 Flexible / Annual Contract
                      </option>
                    </select>
                  </div>
                </div>

                {/* Custom Branding & Packaging Options */}
                <div className="mt-3.5 space-y-2">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Custom Branding & Value Added Services
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {brandingOptions.map((opt) => {
                      const checked = formData.brandingNeeds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleCheckboxToggle(opt.id)}
                          className={`p-2.5 rounded-xl border text-left text-xs font-medium flex items-center gap-2.5 transition cursor-pointer ${
                            checked
                              ? "bg-blue-50/80 border-blue-400 text-blue-900 font-bold"
                              : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                              checked
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {checked && <Check size={11} strokeWidth={3} />}
                          </div>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Form Grid Section 3: Shipping & Custom Notes */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <MapPin size={15} className="text-blue-600" />
                  3. Delivery Location & Special Notes
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Destination Pincode
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="e.g. 560001"
                      value={formData.deliveryPincode}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          deliveryPincode: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      City & State
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru, Karnataka"
                      value={formData.deliveryCity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          deliveryCity: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                      Specific Requirements / Custom Instructions
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Mention any custom specifications, color variants, gift hamper combo needs, or packaging requirements..."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-600 bg-white text-xs outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Instant Quotation Summary Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" />
                    <span className="text-xs font-bold">
                      Automated Quotation Estimate Breakdown
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    B2B Tier Applied
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Total Quantity
                    </span>
                    <span className="font-extrabold text-sm">
                      {currentQty} Units
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Tier Unit Rate
                    </span>
                    <span className="font-extrabold text-sm text-emerald-400">
                      ₹{(Number(activeUnitPrice) || 0).toLocaleString("en-IN")}
                      /pc
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Volume Savings
                    </span>
                    <span className="font-extrabold text-sm text-amber-300">
                      ₹{(Number(estimatedSavings) || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Est. Net Amount (Inc. GST)
                    </span>
                    <span className="font-black text-sm text-white">
                      ₹{(Number(estimatedTotal) || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-2xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Generating RFQ...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Send Quotation Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
