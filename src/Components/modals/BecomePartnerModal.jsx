import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GitBranch,
  Network,
  Sparkles,
  Store,
  X,
  Zap,
} from "lucide-react";

const DASHBOARD_URL = (
  import.meta.env.VITE_DASHBOARD_URL || "http://dashboard.localhost:5173"
).replace(/\/$/, "");

const DISTRIBUTOR_URL = (
  import.meta.env.VITE_DISTRIBUTOR_URL || "http://distributor.localhost:5173"
).replace(/\/$/, "");

export default function BecomePartnerModal({ open, onClose }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const handleQuickStart = (path) => {
    onClose();
    navigate(path);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="become-partner-title"
    >
      <div
        className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-[fadeIn_0.15s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-6 py-5 sm:px-8 sm:py-6 bg-gradient-to-r from-[#0f172a] via-[#133b49] to-[#0f766e] text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close partner modal"
            className="absolute right-4 top-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/90 transition cursor-pointer"
          >
            <X size={18} />
          </button>

          <h2
            id="become-partner-title"
            className="text-xl sm:text-2xl font-black tracking-tight mt-2.5"
          >
            Grow Your Business with ILumaaStudio
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl">
            Choose whether you want to launch a storefront &amp; sell directly,
            or join our multi-level distributor network.
          </p>
        </div>

        {/* Two Program Options */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-5 bg-[#FAFAF9]">
          {/* Option 1: Sell on ILumaaStudio */}
          <div className="rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 p-5 sm:p-6 shadow-xs flex flex-col justify-between transition-all">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0f766e] flex items-center justify-center shrink-0">
                  <Store size={22} />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Merchant &amp; Brand
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Sell on ILumaaStudio
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Launch your branded online storefront, manage POS &amp;
                  multi-warehouse inventory, and accept omnichannel orders.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600 shrink-0"
                  />
                  <span>Custom brand subdomain &amp; storefront</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600 shrink-0"
                  />
                  <span>Catalog, bookings &amp; automated settlements</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600 shrink-0"
                  />
                  <span>30-day free trial with instant setup</span>
                </li>
              </ul>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2.5">
              <a
                href={`${DASHBOARD_URL}/businessRegistration`}
                onClick={onClose}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f766e] hover:bg-[#0d5f59] text-white font-bold text-xs sm:text-sm py-2.5 px-4 shadow-sm transition"
              >
                <Building2 size={15} />
                <span>Sell on ILumaaStudio</span>
                <ArrowRight size={15} />
              </a>

              <button
                type="button"
                onClick={() => handleQuickStart("/businessRegistration")}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 font-bold text-xs py-2 px-4 transition cursor-pointer"
              >
                <Zap size={13} />
                <span>Quick Start Registration</span>
              </button>
            </div>
          </div>

          {/* Option 2: Join MLM Partner Program */}
          <div className="rounded-2xl bg-white border border-slate-200 hover:border-blue-400 p-5 sm:p-6 shadow-xs flex flex-col justify-between transition-all">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-[#004AC6] flex items-center justify-center shrink-0">
                  <Network size={22} />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-50 text-[#004AC6] border border-blue-200">
                  Distributor Network
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Join MLM Partner Program
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Become a regional distributor or stockist, build L1–L4 partner
                  teams, and earn referral &amp; volume overrides.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#004AC6] shrink-0" />
                  <span>Up to 18% direct + L1–L4 team overrides</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#004AC6] shrink-0" />
                  <span>Shareable Studio product &amp; business links</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#004AC6] shrink-0" />
                  <span>Real-time genealogy tree &amp; payouts</span>
                </li>
              </ul>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2.5">
              <a
                href={`${DISTRIBUTOR_URL}/join`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#004AC6] hover:bg-blue-700 text-white font-bold text-xs sm:text-sm py-2.5 px-4 shadow-sm transition"
              >
                <GitBranch size={15} />
                <span>Join MLM Partner Program</span>
                <ArrowRight size={15} />
              </a>

              <button
                type="button"
                onClick={() => handleQuickStart("/distributorRegistration")}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-[#004AC6] font-bold text-xs py-2 px-4 transition cursor-pointer"
              >
                <Zap size={13} />
                <span>Quick Start Registration</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Compare subscription tiers &amp; commissions before joining
          </span>
          <button
            type="button"
            onClick={() => handleQuickStart("/business-pricing")}
            className="font-bold text-[#0f766e] hover:underline cursor-pointer"
          >
            View Plans &amp; Pricing &rarr;
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
