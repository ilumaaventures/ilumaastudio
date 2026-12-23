import React, { useState, useRef, useEffect } from "react";
import {
  Phone,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  Edit2,
} from "lucide-react";
import toast from "react-hot-toast";

const COUNTRY_CODES = [
  { code: "+91", label: "IN (+91)" },
  { code: "+1", label: "US (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+971", label: "UAE (+971)" },
];

const OTP_LENGTH = 6;

const MobileOtpLogin = ({ onBackToEmail, onVerified }) => {
  const [step, setStep] = useState("mobile"); // "mobile" | "otp" | "verified"
  const [countryCode, setCountryCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [timer, setTimer] = useState(30);
  const [submitting, setSubmitting] = useState(false);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, timer]);

  useEffect(() => {
    if (step === "otp") {
      otpRefs.current[0]?.focus();
    }
  }, [step]);

  const handleMobileChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(digits);
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (mobileNumber.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setOtp(Array(OTP_LENGTH).fill(""));
      setTimer(30);
      setStep("otp");
      toast.success(`OTP sent to ${countryCode} ${mobileNumber}`);
    }, 400);
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = digit;
    setOtp(nextOtp);

    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const nextOtp = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((char, idx) => {
      nextOtp[idx] = char;
    });
    setOtp(nextOtp);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleResendOtp = () => {
    if (timer > 0) return;
    setOtp(Array(OTP_LENGTH).fill(""));
    setTimer(30);
    toast.success(`New OTP sent to ${countryCode} ${mobileNumber}`);
    otpRefs.current[0]?.focus();
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < OTP_LENGTH) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep("verified");
      toast.success("Mobile number verified!");
      if (onVerified) {
        onVerified({ countryCode, mobileNumber, otp: code });
      }
    }, 500);
  };

  const maskedMobile =
    mobileNumber.length >= 4
      ? `${countryCode} ••••• •${mobileNumber.slice(-4)}`
      : `${countryCode} ${mobileNumber}`;

  if (step === "verified") {
    return (
      <div className="py-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 size={24} />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            Verification Complete
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Signed in with {maskedMobile}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToEmail}
          className="text-xs font-bold text-[#2563eb] hover:underline cursor-pointer"
        >
          Back to Login Options
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      {/* Step Indicator */}
      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
        <div className="w-7 h-7 rounded-lg bg-[#2563eb] text-white flex items-center justify-center shrink-0">
          {step === "mobile" ? <Phone size={14} /> : <ShieldCheck size={14} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-800 dark:text-slate-100 text-[11px]">
            {step === "mobile"
              ? "Step 1 of 2 • Mobile Number"
              : "Step 2 of 2 • Verify OTP"}
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
            {step === "mobile"
              ? "We'll send a 6-digit one-time verification code"
              : `Enter the 6-digit code sent to ${maskedMobile}`}
          </p>
        </div>
      </div>

      {step === "mobile" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300 block">
              Mobile Number
            </label>
            <div className="flex items-center gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                aria-label="Country code"
                className="px-2.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-[#2563eb] cursor-pointer"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <Phone
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={mobileNumber}
                  onChange={handleMobileChange}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium tracking-wide outline-none focus:border-[#2563eb]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || mobileNumber.length < 10}
            className="w-full py-3 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{submitting ? "Sending OTP..." : "Send OTP"}</span>
            <ArrowRight size={14} />
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Enter 6-Digit OTP
            </span>
            <button
              type="button"
              onClick={() => setStep("mobile")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563eb] hover:underline cursor-pointer"
            >
              <Edit2 size={11} />
              <span>Change Number</span>
            </button>
          </div>

          <div
            className="grid grid-cols-6 gap-2"
            onPaste={handleOtpPaste}
          >
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  otpRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                aria-label={`OTP digit ${index + 1}`}
                className="w-full h-11 text-center text-sm font-black bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-blue-500/15 transition"
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              Didn&apos;t receive the code?
            </span>
            <button
              type="button"
              disabled={timer > 0}
              onClick={handleResendOtp}
              className={`inline-flex items-center gap-1 font-bold ${
                timer > 0
                  ? "text-slate-400 cursor-not-allowed"
                  : "text-[#2563eb] hover:underline cursor-pointer"
              }`}
            >
              <RefreshCw size={11} />
              <span>{timer > 0 ? `Resend in ${timer}s` : "Resend OTP"}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting || otp.join("").length < OTP_LENGTH}
            className="w-full py-3 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck size={15} />
            <span>{submitting ? "Verifying..." : "Verify & Sign In"}</span>
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={onBackToEmail}
        className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowLeft size={13} />
        <span>Back to Email & Password</span>
      </button>
    </div>
  );
};

export default MobileOtpLogin;
