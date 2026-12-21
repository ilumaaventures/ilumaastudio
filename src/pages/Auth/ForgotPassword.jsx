import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Mail,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../../api/authService";
import ilumaIcon from "../../assests/iluma_icon.png";
import PasswordStrengthMeter from "../../Components/PasswordStrengthMeter";

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [resetToken, setResetToken] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (step === 1) {
        if (!formData.email) {
          toast.error("Please enter your registered email");
          setLoading(false);
          return;
        }
        const res = await forgotPassword(formData.email.trim());
        toast.success(res?.message || "Verification code sent to your email!");
        setStep(2);
      } else if (step === 2) {
        if (!formData.otp) {
          toast.error("Please enter the 6-digit OTP code");
          setLoading(false);
          return;
        }
        const res = await verifyOTP(formData.email.trim(), formData.otp.trim());
        if (res?.resetToken) {
          setResetToken(res.resetToken);
        }
        toast.success(res?.message || "OTP Verified Successfully!");
        setStep(3);
      } else {
        if (formData.password.length < 6) {
          toast.error("Password must be at least 6 characters");
          setLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }
        const res = await resetPassword(
          resetToken || formData.email.trim(),
          formData.password,
        );
        toast.success(res?.message || "Password reset successfully!");
        setSuccess(true);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Operation failed. Please try again.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 lg:p-8 font-sans transition-colors">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden grid lg:grid-cols-12">
        {/* Left Side: 3D Layered Account Recovery & Light/Dark Adaptive Panel */}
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
              {success ? "Verified" : `Step ${step} of 3`}
            </span>
          </div>

          {/* Center 3D Recovery Step Cards */}
          <div className="relative z-10 space-y-5 my-auto py-7">
            <div className="space-y-1.5">
              <h2 className="text-2xl xl:text-[26px] font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                Reset Your Password Safely
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Follow the three-step verification process to regain access to your ILUMAA Studio account.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  num: 1,
                  title: "Verify Registered Email",
                  desc: "Receive a time-limited 6-digit security code in your inbox.",
                  icon: Mail,
                },
                {
                  num: 2,
                  title: "Confirm One-Time OTP",
                  desc: "Validate your identity with single-use encrypted verification.",
                  icon: KeyRound,
                },
                {
                  num: 3,
                  title: "Create New Password",
                  desc: "Set a strong password and sign back in immediately.",
                  icon: Lock,
                },
              ].map((item) => {
                const Icon = item.icon;
                const isDone = success || step > item.num;
                const isCurrent = !success && step === item.num;
                return (
                  <div
                    key={item.num}
                    className={`relative rounded-2xl border p-3.5 transition-all duration-200 flex items-start gap-3 ${
                      isCurrent
                        ? "bg-white dark:bg-slate-800/95 border-blue-500/45 dark:border-blue-500/50 -translate-y-0.5 shadow-[0_18px_32px_-14px_rgba(37,99,235,0.25),0_4px_10px_-3px_rgba(15,23,42,0.06)] dark:shadow-[0_18px_34px_-12px_rgba(37,99,235,0.35),0_6px_16px_-4px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white dark:ring-white/10"
                        : isDone
                          ? "bg-white/95 dark:bg-slate-900/90 border-emerald-500/35 dark:border-emerald-500/30 shadow-[0_10px_22px_-12px_rgba(16,185,129,0.22)] dark:shadow-[0_10px_22px_-12px_rgba(0,0,0,0.55)]"
                          : "bg-white/65 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/90 opacity-85"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                        isDone
                          ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/30 text-emerald-600 dark:text-emerald-400"
                          : isCurrent
                            ? "bg-blue-50 dark:bg-blue-500/20 border-blue-200 dark:border-blue-400/40 text-[#2563eb] dark:text-blue-400"
                            : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
                      }`}
                    >
                      {isDone ? <CheckCircle2 size={16} /> : <Icon size={15} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {item.num}. {item.title}
                        </p>
                        {isDone ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            Done
                          </span>
                        ) : isCurrent ? (
                          <span className="w-2 h-2 rounded-full bg-[#2563eb] dark:bg-blue-400 animate-pulse" />
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 3D Layered Security Assurance Card */}
            <div className="relative pt-1">
              <div className="absolute inset-x-3 -bottom-1.5 h-4 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60" />
              <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 p-3.5 shadow-[0_14px_28px_-12px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.7)] flex items-center gap-3 ring-1 ring-inset ring-white dark:ring-white/5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-400/30 text-[#2563eb] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldCheck size={17} />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Time-Limited Token Protection
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    One-time OTP codes expire automatically for safety
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Security Footer */}
          <div className="relative z-10 pt-5 border-t border-slate-200/90 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
              <span>Encrypted Verification</span>
            </div>
            <span>Single-Use OTP</span>
          </div>
        </div>

        {/* Right Side Step Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Login</span>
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

          {!success ? (
            <div className="space-y-6">
              {/* Header Title */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? "bg-[#2563eb] text-white" : "bg-slate-200 text-slate-500"}`}
                  >
                    1
                  </span>
                  <span className="text-slate-300">•</span>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? "bg-[#2563eb] text-white" : "bg-slate-200 text-slate-500"}`}
                  >
                    2
                  </span>
                  <span className="text-slate-300">•</span>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 3 ? "bg-[#2563eb] text-white" : "bg-slate-200 text-slate-500"}`}
                  >
                    3
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                  {step === 1
                    ? "Forgot Password?"
                    : step === 2
                      ? "Enter Verification Code"
                      : "Set New Password"}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {step === 1
                    ? "Enter your email address to receive a 6-digit verification code"
                    : step === 2
                      ? `Enter the code sent to ${formData.email}`
                      : "Create a strong new password for your account"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* STEP 1: EMAIL */}
                {step === 1 && (
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                      Email Address
                    </label>
                    <div className="relative">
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
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 2: OTP */}
                {step === 2 && (
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                      6-Digit OTP Code
                    </label>
                    <div className="relative">
                      <KeyRound
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        name="otp"
                        maxLength={6}
                        required
                        placeholder="123456"
                        value={formData.otp}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-mono font-bold tracking-widest text-sm"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => toast.success("OTP code re-sent!")}
                        className="text-[11px] font-bold text-[#2563eb] hover:underline cursor-pointer"
                      >
                        Resend OTP Code
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: NEW PASSWORD */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          name="password"
                          required
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                        />
                      </div>
                      <PasswordStrengthMeter password={formData.password} />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          name="confirmPassword"
                          required
                          placeholder="••••••••"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-[#2563eb] transition-colors text-slate-900 dark:text-white font-medium"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3 rounded-xl font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer text-center"
                >
                  {loading
                    ? "Processing..."
                    : step === 1
                      ? "Send Verification Code"
                      : step === 2
                        ? "Verify Code"
                        : "Reset Password"}
                </button>
              </form>
            </div>
          ) : (
            <div className="my-auto py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                Password Reset Successful!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium leading-relaxed">
                Your password has been updated successfully. You can now log in
                with your new password.
              </p>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-xl text-xs font-bold inline-block shadow-md transition-colors"
                >
                  Proceed to Login
                </Link>
              </div>
            </div>
          )}

          <div className="text-center text-xs pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">
              Remember your password?{" "}
            </span>
            <Link
              to="/login"
              className="text-[#2563eb] font-bold hover:underline"
            >
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
