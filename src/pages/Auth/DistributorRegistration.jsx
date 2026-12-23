import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GitBranch,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Network,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Warehouse,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  registerDistributor,
  sendOTP,
  verifyDistributorReferral,
  verifyOTP,
} from "../../api/authService";
import PasswordStrengthMeter from "../../Components/PasswordStrengthMeter";

const DISTRIBUTOR_URL = (
  import.meta.env.VITE_DISTRIBUTOR_URL || "http://distributor.localhost:5173"
).replace(/\/$/, "");

export default function DistributorRegistration() {
  const [searchParams] = useSearchParams();
  const [distributorType, setDistributorType] = useState("BUSINESS");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    businessName: "",
    entityType: "Proprietorship",
    gstExempt: false,
    gstin: "",
    panNumber: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    targetTier: "District Distribution Lead",
    referralCode: searchParams.get("ref") || "",
    acceptsTermsAndPrivacy: false,
  });

  const [sponsor, setSponsor] = useState(null);
  const [checkingRef, setCheckingRef] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  // Email OTP verification states
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpError, setOtpError] = useState("");

  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  useEffect(() => {
    const clean = (formData.referralCode || "").trim().toUpperCase();
    if (!clean || clean.length < 4) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setCheckingRef(true);
        const res = await verifyDistributorReferral(clean);
        if (active && res?.sponsor) {
          setSponsor(res.sponsor);
        }
      } catch {
        if (active) setSponsor(null);
      } finally {
        if (active) setCheckingRef(false);
      }
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [formData.referralCode]);

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;
    if (name === "email") {
      value = value.toLowerCase();
      if (isEmailVerified && value.trim() !== verifiedEmail) {
        setIsEmailVerified(false);
        setVerifiedEmail("");
      }
    }
    if (name === "pincode") value = value.replace(/\D/g, "").slice(0, 6);
    if (name === "gstin" || name === "panNumber" || name === "referralCode") {
      value = value.toUpperCase();
    }
    if (name === "referralCode" && value.trim().length < 4) {
      setSponsor(null);
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error("Full name, email, and mobile number are required.");
      return false;
    }
    if (distributorType === "BUSINESS" && !formData.businessName.trim()) {
      toast.error("Business name is required for Business Distributor.");
      return false;
    }
    if (!formData.address.trim() || !formData.city.trim() || !formData.state.trim() || formData.pincode.trim().length !== 6) {
      toast.error("Address, city, state, and 6-digit PIN code are required.");
      return false;
    }
    if (formData.password.trim().length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return false;
    }
    if (!formData.acceptsTermsAndPrivacy) {
      toast.error("Please accept the Terms of Service and Privacy Policy.");
      return false;
    }
    return true;
  };

  const performRegistration = async () => {
    try {
      setLoading(true);
      const cleanRef = formData.referralCode.trim().toUpperCase();
      const res = await registerDistributor({
        onboardingMode: cleanRef ? "REFERRAL" : "DIRECT",
        referralCode: cleanRef || undefined,
        distributorType,
        fullName: formData.fullName.trim(),
        businessName:
          distributorType === "BUSINESS"
            ? formData.businessName.trim()
            : formData.fullName.trim(),
        entityType: distributorType === "BUSINESS" ? formData.entityType : "Proprietorship",
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        targetTier: formData.targetTier,
        acceptsTermsAndPrivacy: formData.acceptsTermsAndPrivacy,
        agreedTerms: formData.acceptsTermsAndPrivacy,
        kyc: {
          panNumber: formData.panNumber.trim().toUpperCase(),
          gstExempt: distributorType === "INDIVIDUAL" ? true : formData.gstExempt,
          gstin:
            distributorType === "BUSINESS" && !formData.gstExempt
              ? formData.gstin.trim().toUpperCase()
              : "",
        },
      });

      toast.success("Distributor registration completed!");
      setSubmittedResult(res);
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to register distributor.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateOtp = async () => {
    if (!validateForm()) return;
    const cleanEmail = formData.email.trim().toLowerCase();
    try {
      setOtpSending(true);
      setOtpError("");
      setOtpCode(["", "", "", "", "", ""]);
      await sendOTP(formData.fullName.trim(), cleanEmail, "registration");
      toast.success(`Verification code sent to ${cleanEmail}`);
      setOtpTimer(60);
      setShowOtpModal(true);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to send verification OTP.";
      toast.error(msg);
      setOtpError(msg);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    if (e) e.preventDefault();
    const fullOtp = otpCode.join("").trim();
    if (fullOtp.length !== 6) {
      setOtpError("Please enter the complete 6-digit verification code.");
      return;
    }
    const cleanEmail = formData.email.trim().toLowerCase();
    try {
      setOtpVerifying(true);
      setOtpError("");
      await verifyOTP(cleanEmail, fullOtp);
      toast.success("Email verified! Completing distributor registration...");
      setIsEmailVerified(true);
      setVerifiedEmail(cleanEmail);
      setShowOtpModal(false);
      await performRegistration();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Invalid or expired OTP code.";
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleOtpDigitChange = (index, value) => {
    const cleanVal = value.replace(/[^0-9]/g, "");
    if (!cleanVal && value !== "") return;

    const newOtp = [...otpCode];
    if (cleanVal.length > 1) {
      const pasted = cleanVal.slice(0, 6).split("");
      pasted.forEach((d, i) => {
        if (i < 6) newOtp[i] = d;
      });
      setOtpCode(newOtp);
      const nextIdx = Math.min(pasted.length, 5);
      document.getElementById(`studio-dist-otp-input-${nextIdx}`)?.focus();
      return;
    }

    newOtp[index] = cleanVal;
    setOtpCode(newOtp);
    setOtpError("");

    if (cleanVal && index < 5) {
      document.getElementById(`studio-dist-otp-input-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      document.getElementById(`studio-dist-otp-input-${index - 1}`)?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const cleanEmail = formData.email.trim().toLowerCase();
    if (!isEmailVerified || verifiedEmail !== cleanEmail) {
      await handleInitiateOtp();
      return;
    }
    await performRegistration();
  };

  if (submittedResult) {
    const distId =
      submittedResult?.user?.distributorId ||
      submittedResult?.distributor?.distributorCode ||
      "DIST-NEW";
    const refCode =
      submittedResult?.user?.referralCode ||
      submittedResult?.distributor?.ownReferralCode ||
      "";

    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
            <CheckCircle2 size={42} />
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Distributor Account Ready!
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Welcome, <strong className="text-slate-900">{formData.fullName}</strong>. Your{" "}
            {distributorType === "BUSINESS" ? "Business" : "Individual"} Distributor account is active.
          </p>

          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 text-left space-y-2 text-xs">
            <p className="font-bold text-[#004AC6] uppercase tracking-wider text-[11px]">
              Your Distributor Credentials
            </p>
            <p className="text-slate-700">
              <strong>Distributor ID:</strong>{" "}
              <span className="font-mono font-bold text-slate-900">{distId}</span>
            </p>
            {refCode && (
              <p className="text-slate-700">
                <strong>Your Referral Code:</strong>{" "}
                <span className="font-mono font-bold text-slate-900">{refCode}</span>
              </p>
            )}
            <p className="text-slate-700">
              <strong>Login Email:</strong> {formData.email}
            </p>
            <p className="text-slate-500 pt-1">
              Sign in to complete your KYC &amp; settlement bank verification inside the Distributor Portal.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              window.open(
                `${DISTRIBUTOR_URL}/login`,
                "_blank",
                "noopener,noreferrer",
              )
            }
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#004AC6] hover:bg-blue-700 py-3.5 text-sm font-bold text-white shadow-md transition cursor-pointer"
          >
            <span>Proceed to Distributor Login</span>
            <ArrowRight size={16} />
          </button>

          <Link
            to="/"
            className="mt-4 inline-block text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Back to ILumaaStudio Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] font-sans text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="hidden lg:col-span-4 lg:flex flex-col justify-between space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-[#004AC6]">
                <Sparkles size={14} /> Join ILUMAA MLM Network
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-900">
                {distributorType === "BUSINESS"
                  ? "Business Distributor Hub"
                  : "Individual Distributor Partner"}
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Complete your {distributorType === "BUSINESS" ? "business entity, warehouse address, and contact" : "personal, territory address, and contact"} details below. Full KYC document uploads happen cleanly after login.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mt-0.5 rounded-lg bg-blue-50 p-2 text-[#004AC6]">
                    <Network size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Multi-Level Overrides
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Earn direct margins plus L1–L4 partner &amp; business referral commissions.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mt-0.5 rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <Warehouse size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Territory &amp; Tier Allocation
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lock your regional PIN code and opening stock tier.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mt-0.5 rounded-lg bg-amber-50 p-2 text-amber-600">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Post-Login KYC Portal
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Sign in immediately and submit PAN, GST &amp; bank proofs anytime.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs text-slate-600 flex items-center gap-2.5">
              <HelpCircle size={16} className="text-[#004AC6] shrink-0" />
              <span>
                Already registered?{" "}
                <a
                  href={`${DISTRIBUTOR_URL}/login`}
                  className="font-bold text-[#004AC6] hover:underline"
                >
                  Log in to Distributor Portal
                </a>
              </span>
            </div>
          </div>

          {/* Right Column: Registration Form */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#004AC6]">
                    <GitBranch size={13} /> Partner Application
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    {distributorType === "BUSINESS"
                      ? "Business Distributor Registration"
                      : "Individual Distributor Registration"}
                  </h2>
                </div>

                {/* Individual vs Business Toggle */}
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setDistributorType("INDIVIDUAL")}
                    className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                      distributorType === "INDIVIDUAL"
                        ? "bg-white text-[#004AC6] shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Individual
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistributorType("BUSINESS")}
                    className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                      distributorType === "BUSINESS"
                        ? "bg-white text-[#004AC6] shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Business
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 text-xs font-medium">
                {/* Identity & Business */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      {distributorType === "BUSINESS"
                        ? "Authorized Person Full Name *"
                        : "Full Name *"}
                    </label>
                    <div className="relative">
                      <UserRound size={16} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="e.g. Rohan Malhotra"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-slate-700 font-semibold">
                        Email Address *
                      </label>
                      {isEmailVerified &&
                      verifiedEmail === formData.email.trim().toLowerCase() ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-amber-600 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-md">
                          Verification Required
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="partner@domain.com"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                    </div>
                  </div>

                  {distributorType === "BUSINESS" ? (
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1.5">
                        Legal Business / Firm Name *
                      </label>
                      <div className="relative">
                        <Building2 size={16} className="absolute left-3.5 top-3 text-slate-400" />
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleChange}
                          placeholder="e.g. Malhotra Logistics LLP"
                          required
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1.5">
                        PAN Number (Optional now)
                      </label>
                      <input
                        type="text"
                        name="panNumber"
                        maxLength={10}
                        value={formData.panNumber}
                        onChange={handleChange}
                        placeholder="ABCDE1234F"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 font-mono uppercase focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                    </div>
                  )}

                  {distributorType === "BUSINESS" && (
                    <>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1.5">
                          Entity Legal Structure *
                        </label>
                        <select
                          name="entityType"
                          value={formData.entityType}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                        >
                          <option value="Proprietorship">Proprietorship</option>
                          <option value="Partnership Firm">Partnership Firm</option>
                          <option value="LLP">Limited Liability Partnership (LLP)</option>
                          <option value="Private Limited">Private Limited Company</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-slate-700 font-semibold">
                            GSTIN (Optional now)
                          </label>
                          <label className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.gstExempt}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  gstExempt: e.target.checked,
                                }))
                              }
                            />
                            Exempt
                          </label>
                        </div>
                        <input
                          type="text"
                          name="gstin"
                          maxLength={15}
                          disabled={formData.gstExempt}
                          value={formData.gstExempt ? "EXEMPT" : formData.gstin}
                          onChange={handleChange}
                          placeholder="07AAACI1122D1Z8"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 font-mono uppercase focus:border-[#004AC6] focus:bg-white outline-none transition disabled:opacity-60"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Address & Territory */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      {distributorType === "BUSINESS"
                        ? "Warehouse / Office Address *"
                        : "Residential / Operations Address *"}
                    </label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="House / Plot No., Street, Area"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">City *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Lucknow"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">State *</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="e.g. Uttar Pradesh"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">PIN Code *</label>
                    <input
                      type="text"
                      name="pincode"
                      maxLength={6}
                      value={formData.pincode}
                      onChange={handleChange}
                      placeholder="226001"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 font-mono focus:border-[#004AC6] focus:bg-white outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      Target Partner Tier
                    </label>
                    <select
                      name="targetTier"
                      value={formData.targetTier}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                    >
                      <option value="Local Retail Stockist">Local Retail Stockist</option>
                      <option value="District Distribution Lead">District Distribution Lead</option>
                      <option value="State Sub-Hub">State Sub-Hub</option>
                    </select>
                  </div>
                </div>

                {/* Password & Referral */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      Create Password *
                    </label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Minimum 6 characters"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-10 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <PasswordStrengthMeter password={formData.password} />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1.5">
                      Confirm Password *
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm password"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-slate-900 focus:border-[#004AC6] focus:bg-white outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5">
                    Sponsor Referral Code{" "}
                    <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Award size={16} className="absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      name="referralCode"
                      value={formData.referralCode}
                      onChange={handleChange}
                      placeholder="e.g. ILM-AARAV-001 (leave blank for Direct)"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-10 py-2.5 text-slate-900 uppercase placeholder:normal-case focus:border-[#004AC6] focus:bg-white outline-none transition"
                    />
                    {checkingRef && (
                      <Loader2
                        size={14}
                        className="animate-spin text-slate-400 absolute right-3.5 top-3.5"
                      />
                    )}
                  </div>
                  {sponsor && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                      <CheckCircle2 size={13} className="shrink-0" />
                      <span>
                        Sponsor: {sponsor.name} ({sponsor.distributorId}) · {sponsor.zone} Zone
                      </span>
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.acceptsTermsAndPrivacy}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        acceptsTermsAndPrivacy: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#004AC6] cursor-pointer shrink-0"
                  />
                  <span>
                    I have read and accept the{" "}
                    <Link
                      to="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#004AC6] hover:underline font-semibold"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#004AC6] hover:underline font-semibold"
                    >
                      Privacy Policy
                    </Link>
                    , and confirm all registration details are accurate.
                  </span>
                </label>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-500">
                    Full KYC documents &amp; bank details can be submitted on the KYC page after login.
                  </p>
                  <button
                    type="submit"
                    disabled={loading || otpSending}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#004AC6] hover:bg-blue-700 px-6 py-3 font-bold text-white shadow-md transition cursor-pointer disabled:opacity-60"
                  >
                    {otpSending ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Sending OTP...</span>
                      </>
                    ) : loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Registering...</span>
                      </>
                    ) : isEmailVerified &&
                      verifiedEmail === formData.email.trim().toLowerCase() ? (
                      <>
                        <span>Register as Distributor</span>
                        <ArrowRight size={16} />
                      </>
                    ) : (
                      <>
                        <span>Verify Email &amp; Register</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Email OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-2xl space-y-5">
            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#004AC6] flex items-center justify-center mx-auto ring-8 ring-blue-50/50">
              <Mail size={28} />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#004AC6] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Email Ownership Verification
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                Verify Partner Email
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-xs mx-auto">
                We&apos;ve sent a 6-digit verification code to{" "}
                <strong className="text-slate-800">{formData.email}</strong>. Enter the code below to complete your distributor registration.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 sm:gap-2.5">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  id={`studio-dist-otp-input-${idx}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-black rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none focus:border-[#004AC6] focus:bg-white focus:ring-2 focus:ring-[#004AC6]/20 transition"
                />
              ))}
            </div>

            {otpError && (
              <p className="text-xs text-rose-500 font-bold flex items-center justify-center gap-1">
                <AlertCircle size={13} />
                {otpError}
              </p>
            )}

            <button
              type="button"
              disabled={otpVerifying || otpCode.join("").length !== 6}
              onClick={() => void handleVerifyOtpSubmit()}
              className="w-full py-3.5 rounded-xl bg-[#004AC6] hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-md"
            >
              {otpVerifying ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Complete Registration</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <div className="text-xs text-slate-500">
              {otpTimer > 0 ? (
                <span>
                  Resend code in <strong className="text-slate-700">{otpTimer}s</strong>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={otpSending}
                  onClick={() => void handleInitiateOtp()}
                  className="text-[#004AC6] font-bold hover:underline cursor-pointer"
                >
                  Didn&apos;t receive the code? Resend OTP
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
