import React, { useState } from "react";
import { FaGoogle, FaApple } from "react-icons/fa";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Gift,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { registerUser } from "../../redux/actions/authActions";
import toast from "react-hot-toast";
import {
  sendOTP as sendOTPApi,
  verifyOTP as verifyOTPApi,
} from "../../api/authService";
import ilumaIcon from "../../assests/iluma_icon.png";
import PasswordStrengthMeter from "../../Components/PasswordStrengthMeter";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    referralCode: "",
    acceptsTermsAndPrivacy: false,
  });

  const [sendingOTP, setSendingOTP] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [startTimer, setStartTimer] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const startOtpTimer = () => {
    setTimer(60);
    setStartTimer(true);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setStartTimer(false);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Please enter your Full Name and Email Address first");
      return;
    }
    if (!isValidEmail(formData.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      setSendingOTP(true);
      const res = await sendOTPApi(formData.name.trim(), formData.email.trim());
      setOtpSent(true);
      startOtpTimer();
      toast.success(res?.message || `OTP sent to ${formData.email}`);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to send OTP";
      toast.error(errorMsg);
    } finally {
      setSendingOTP(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!otp.trim() || otp.trim().length !== 6) {
      toast.error("Please enter the 6-digit OTP sent to your email");
      return;
    }
    try {
      setVerifyingOTP(true);
      const res = await verifyOTPApi(formData.email.trim(), otp.trim());
      setEmailVerified(true);
      toast.success(res?.message || "Email verified successfully!");
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Invalid or expired OTP";
      toast.error(errorMsg);
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!emailVerified) {
      toast.error(
        "Please verify your email address with OTP before creating account",
      );
      return;
    }

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.password
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (!formData.acceptsTermsAndPrivacy) {
      toast.error("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await dispatch(
        registerUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          referralCode: formData.referralCode.trim().toUpperCase(),
          acceptsTermsAndPrivacy: formData.acceptsTermsAndPrivacy,
        }),
      );
      toast.success(res?.message || "Registration Successful!");
      navigate(searchParams.get("redirect") || "/");
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Registration failed";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const step1Done = Boolean(
    formData.name.trim() && isValidEmail(formData.email.trim()),
  );
  const step2Done = Boolean(emailVerified);
  const step3Done = Boolean(
    step2Done &&
      formData.phone.trim().length >= 8 &&
      formData.password.length >= 6,
  );
  const activeStep = !step1Done ? 1 : !step2Done ? 2 : 3;

  const onboardingSteps = [
    {
      num: 1,
      title: "Personal & Email Details",
      desc: "Enter your full name and email address to begin.",
      icon: User,
      done: step1Done,
    },
    {
      num: 2,
      title: "Email OTP Verification",
      desc: "Verify the 6-digit one-time code sent to your inbox.",
      icon: Mail,
      done: step2Done,
    },
    {
      num: 3,
      title: "Phone & Account Security",
      desc: "Add your mobile number, password & optional referral.",
      icon: Lock,
      done: step3Done,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 lg:p-8 font-sans transition-colors">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden grid lg:grid-cols-12">
        {/* Left Side: 3D Layered Onboarding Steps & Light/Dark Adaptive Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-slate-100 dark:bg-slate-950/90 border-r border-slate-200/90 dark:border-slate-800 p-8 xl:p-9 text-slate-900 dark:text-white flex-col justify-between transition-colors">
          {/* Subtle 3D Architectural Dot Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:18px_18px] opacity-70 pointer-events-none" />

          {/* Top Brand & Step Progress Pill */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center p-1 shadow-[0_8px_18px_-6px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.7)] group-hover:-translate-y-0.5 transition-transform">
                <img
                  src={ilumaIcon}
                  alt="ILUMAA Studio"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-black text-lg tracking-tight text-slate-900 dark:text-white">
                ILUMAA<span className="text-[#2563eb] dark:text-blue-400">Studio</span>
              </span>
            </Link>

            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-extrabold uppercase tracking-wider text-[#2563eb] dark:text-blue-400 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.22)]">
              Step {activeStep} of 3
            </span>
          </div>

          {/* Center 3D Step Cards */}
          <div className="relative z-10 space-y-5 my-auto py-7">
            <div className="space-y-1.5">
              <h2 className="text-2xl xl:text-[26px] font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                Join ILUMAA Studio
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Complete three quick steps to activate your verified shopper account.
              </p>
            </div>

            <div className="space-y-3">
              {onboardingSteps.map((st) => {
                const Icon = st.icon;
                const isCurrent = activeStep === st.num && !st.done;
                return (
                  <div
                    key={st.num}
                    className={`relative rounded-2xl border p-3.5 transition-all duration-200 flex items-start gap-3 ${
                      isCurrent
                        ? "bg-white dark:bg-slate-800/95 border-blue-500/45 dark:border-blue-500/50 -translate-y-0.5 shadow-[0_18px_32px_-14px_rgba(37,99,235,0.25),0_4px_10px_-3px_rgba(15,23,42,0.06)] dark:shadow-[0_18px_34px_-12px_rgba(37,99,235,0.35),0_6px_16px_-4px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white dark:ring-white/10"
                        : st.done
                          ? "bg-white/95 dark:bg-slate-900/90 border-emerald-500/35 dark:border-emerald-500/30 shadow-[0_10px_22px_-12px_rgba(16,185,129,0.22)] dark:shadow-[0_10px_22px_-12px_rgba(0,0,0,0.55)]"
                          : "bg-white/65 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/90 opacity-85"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                        st.done
                          ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/30 text-emerald-600 dark:text-emerald-400"
                          : isCurrent
                            ? "bg-blue-50 dark:bg-blue-500/20 border-blue-200 dark:border-blue-400/40 text-[#2563eb] dark:text-blue-400"
                            : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
                      }`}
                    >
                      {st.done ? <CheckCircle2 size={16} /> : <Icon size={15} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {st.num}. {st.title}
                        </p>
                        {st.done ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            Done
                          </span>
                        ) : isCurrent ? (
                          <span className="w-2 h-2 rounded-full bg-[#2563eb] dark:bg-blue-400 animate-pulse" />
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {st.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 3D Layered Welcome Perk Card */}
            <div className="relative pt-1">
              <div className="absolute inset-x-3 -bottom-1.5 h-4 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60" />
              <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 p-3.5 shadow-[0_14px_28px_-12px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.7)] flex items-center gap-3 ring-1 ring-inset ring-white dark:ring-white/5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Gift size={17} />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    100 Welcome Loyalty Points
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Credited instantly on account creation
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Trust Footer */}
          <div className="relative z-10 pt-5 border-t border-slate-200/90 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
              <span>256-Bit Encrypted</span>
            </div>
            <span>Verified Onboarding</span>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>

            {/* Mobile Brand Logo */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2563eb] text-white flex items-center justify-center font-black text-sm">
                <img
                  src={ilumaIcon}
                  alt="ILUMAA Studio"
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="font-black text-sm text-slate-900 dark:text-white">
                ILUMAA<span className="text-[#2563eb]">Studio</span>
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Create Account
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Fill in your details below to register your ILumaaStudio account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                Full Name *
              </label>
              <div className="relative">
                <User
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={emailVerified}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                />
              </div>
            </div>

            {/* Email Address & Inline Send OTP */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                Email Address *
              </label>
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={emailVerified}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                  />
                </div>
                {!emailVerified && (
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={sendingOTP || startTimer}
                    className="px-4 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-xl text-xs font-bold shrink-0 transition shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {sendingOTP
                      ? "Sending..."
                      : startTimer
                        ? `Resend (${timer}s)`
                        : otpSent
                          ? "Resend OTP"
                          : "Send OTP"}
                  </button>
                )}
                {emailVerified && (
                  <div className="flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-2.5 rounded-xl shrink-0">
                    <CheckCircle2 size={16} /> Verified
                  </div>
                )}
              </div>
            </div>

            {/* OTP Verification Block */}
            {otpSent && !emailVerified && (
              <div className="p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl space-y-2.5 animate-fadeIn">
                <label className="block text-xs font-bold text-blue-900 dark:text-blue-200 uppercase tracking-wider">
                  Enter 6-Digit OTP Sent to Email
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full border border-blue-300 dark:border-blue-700 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 transition bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono tracking-widest text-center font-bold"
                  />
                  <button
                    onClick={handleVerifyEmail}
                    type="button"
                    disabled={verifyingOTP}
                    className="px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs font-bold shrink-0 shadow transition cursor-pointer"
                  >
                    {verifyingOTP ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              </div>
            )}

            {/* Secondary Form Fields (Visible once Email Verified) */}
            {emailVerified && (
              <div className="space-y-4 pt-1 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Mobile Number */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        required
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                    </div>
                    <PasswordStrengthMeter password={formData.password} />
                  </div>
                </div>

                {/* Referral Code */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] flex items-center justify-between">
                    <span>Referral Code (Optional)</span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1">
                      <Gift size={12} /> Earn 50 Loyalty Points
                    </span>
                  </label>
                  <input
                    type="text"
                    name="referralCode"
                    placeholder="e.g. ADITYA50"
                    value={formData.referralCode}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-mono uppercase tracking-wider font-bold"
                  />
                  <p className="text-[11px] text-slate-400 font-medium">
                    Entering a valid friend's referral code earns both of you
                    +50 bonus loyalty points after your first purchase!
                  </p>
                </div>
              </div>
            )}
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-3 text-[11px] text-slate-600 dark:text-slate-300 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={formData.acceptsTermsAndPrivacy}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    acceptsTermsAndPrivacy: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#2563eb] cursor-pointer shrink-0"
              />
              <span>
                I have read and accept the{" "}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#2563eb] hover:underline font-semibold"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#2563eb] hover:underline font-semibold"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {/* Single Submit Button */}
            <div className="">
              {emailVerified ? (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3 rounded-xl font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer text-center"
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </button>
              ) : (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-center text-xs font-bold text-amber-800 dark:text-amber-300">
                  Please click "Send OTP" above and verify your email to unlock
                  registration.
                </div>
              )}
            </div>
          </form>

          {/* Social Logins */}
          <div className="space-y-4 pt-2">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <span className="relative px-3 bg-white dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Or Sign Up With
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <FaGoogle className="text-red-500" size={14} />
                <span>Google</span>
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <FaApple className="text-slate-900 dark:text-white" size={15} />
                <span>Apple</span>
              </button>
            </div>
          </div>

          {/* Footer Links */}
          <div className="text-center text-xs space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#2563eb] font-bold hover:underline"
              >
                Log in
              </Link>
            </p>
            <p className="text-slate-500 dark:text-slate-400 text-[11px]">
              Want to sell on ILumaaStudio?{" "}
              <Link
                to="/businessRegistration"
                className="text-[#2563eb] font-bold hover:underline"
              >
                Register Business
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
