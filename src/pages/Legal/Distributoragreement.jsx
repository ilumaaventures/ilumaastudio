import React from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Building2,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  GitBranch,
  HelpCircle,
  Landmark,
  Mail,
  Network,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Truck,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

export default function Distributoragreement() {
  const sections = [
    { id: "onboarding", title: "1. Appointment, Partner Types & Onboarding" },
    { id: "kyc", title: "2. KYC, Tax & Banking Compliance" },
    { id: "mlm", title: "3. MLM Structure, Tiers & Override Rules" },
    { id: "commissions", title: "4. Commissions, Business Referrals & Payouts" },
    { id: "territory", title: "5. Territory, Inventory Locks & SLAs" },
    { id: "termination", title: "6. Confidentiality, Suspension & Termination" },
  ];

  const generationSchedule = [
    {
      gen: "G1 · Direct Downline",
      rate: "7.0%",
      desc: "Direct partners onboarded with your referral code",
    },
    {
      gen: "G2 · 2nd Generation",
      rate: "4.0%",
      desc: "Partners onboarded by your G1 downline",
    },
    {
      gen: "G3 · 3rd Generation",
      rate: "2.5%",
      desc: "Third-tier network expansion volume",
    },
    {
      gen: "G4 · 4th Generation",
      rate: "1.5%",
      desc: "Fourth-tier network expansion volume",
    },
  ];

  const tierRanks = [
    {
      tier: "Local Retail Stockist",
      rank: "Bronze Stockist",
      scope: "Local PIN-code retail fulfillment & direct referrals",
    },
    {
      tier: "District Distribution Lead",
      rank: "Silver Hub",
      scope: "District-level hub operations, stock locking & team building",
    },
    {
      tier: "State Sub-Hub",
      rank: "Gold Regional Lead",
      scope: "Multi-district regional supply, business referrals & L1 overrides",
    },
  ];

  return (
    <div className="bg-[#f8fafc] min-h-screen py-6 sm:py-10 font-sans text-slate-800 antialiased pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-left">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link to="/terms" className="hover:text-blue-600 transition-colors">
            Terms of Service
          </Link>
          <ChevronRight size={12} />
          <span className="text-slate-900 font-bold">
            Distributor & MLM Agreement
          </span>
        </div>

        {/* Header Hero Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-200/80 shadow-xs space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563eb] text-xs font-black uppercase tracking-wider">
            <Network size={13} />
            ILUMAA Distributor Network & MLM Governance
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Distributor Agreement
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
            This Distributor Agreement (&ldquo;Agreement&rdquo;) governs your
            participation in the ILUMAA Distributor &amp; Multi-Level Marketing
            (MLM) Network across ILumaaStudio and the ILUMAA Distributor Portal.
            By submitting a distributor registration or accepting this Agreement
            electronically, you agree to be legally bound by these terms,
            alongside our{" "}
            <Link
              to="/terms"
              className="text-[#2563eb] font-semibold hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="text-[#2563eb] font-semibold hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
          <p className="text-[11px] text-slate-400 font-mono">
            Agreement Version: v2.4-2026 • Effective: August 2026
          </p>
        </div>

        {/* 12-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (4 cols): Sticky Table of Contents & Support */}
          <div className="lg:col-span-4 space-y-6 sticky top-24 self-start">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Table of Contents
              </h3>
              <div className="space-y-1.5 text-xs font-bold text-slate-600">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#2563eb] transition-colors"
                  >
                    {sec.title}
                  </a>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                Distributor Compliance Desk
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                For questions about territory mapping, KYC verification, MLM
                commission rules, or settlement holds, contact our partner
                compliance team:
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
                <Mail size={14} className="text-[#2563eb]" />
                <a
                  href="mailto:legal@ilumaastudio.com"
                  className="hover:underline text-[#2563eb]"
                >
                  legal@ilumaastudio.com
                </a>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-blue-50/80 border border-blue-100 shadow-xs space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2563eb] flex items-center justify-center font-bold">
                  <HelpCircle size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">
                    Ready to Partner?
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Join the ILUMAA Distributor Network
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register as an Individual or Business Distributor to unlock
                territory hubs, referral codes, and tiered overrides.
              </p>
              <Link
                to="/distributor-registration"
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Register as Distributor</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Right Column (8 cols): Detailed Agreement */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs space-y-8 text-xs sm:text-sm leading-relaxed text-slate-600">
            {/* Section 1 */}
            <section id="onboarding" className="space-y-3 scroll-mt-28">
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <Building2 size={20} className="text-[#2563eb] shrink-0" />
                1. Appointment, Partner Types &amp; Onboarding Modes
              </h2>
              <p>
                ILUMAA appoints eligible applicants as independent,
                non-exclusive Distributors (&ldquo;Partner&rdquo; or
                &ldquo;Distributor&rdquo;). This Agreement does not create an
                employer-employee, joint venture, or agency relationship.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <p className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#2563eb]" />
                    Distributor Classifications
                  </p>
                  <p className="text-xs text-slate-600">
                    Applicants may register as an <strong>Individual</strong>{" "}
                    distributor or a <strong>Business</strong> entity
                    (Proprietorship, Partnership, LLP, Private Limited, or
                    Public Limited).
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <p className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <GitBranch size={14} className="text-[#2563eb]" />
                    Direct vs. Referral Onboarding
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong>Direct</strong> applicants are mapped to an active
                    zonal hub by PIN code. <strong>Referral</strong> applicants
                    join under an existing Sponsor&apos;s referral code (e.g.,{" "}
                    <span className="font-mono">ILM-...</span>) and are placed in
                    that Sponsor&apos;s downline tree.
                  </p>
                </div>
              </div>
              <p>
                Upon registration, each Partner is assigned a unique{" "}
                <strong>Distributor Code</strong>, a personal{" "}
                <strong>Referral Code</strong>, and a designated{" "}
                <strong>Hub / Warehouse Code</strong>.
              </p>
            </section>

            {/* Section 2 */}
            <section
              id="kyc"
              className="space-y-3 scroll-mt-28 pt-6 border-t border-slate-100"
            >
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <FileCheck2 size={20} className="text-[#2563eb] shrink-0" />
                2. KYC Verification, Tax &amp; Banking Compliance
              </h2>
              <p>
                Full commercial activation, commission payouts, and settlement
                withdrawals require successful Know Your Customer (KYC) and
                banking verification:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>
                  <strong>Identity &amp; Tax Documents:</strong> Valid PAN,
                  Aadhaar / Identity Proof, Address or Warehouse Proof, and
                  applicable GST Certificate (or a valid GST-exempt declaration
                  where permitted by law).
                </li>
                <li>
                  <strong>Bank Account Verification:</strong> Active Indian
                  bank account with matching account holder name, account
                  number, IFSC code, and bank proof / penny-drop verification.
                </li>
                <li>
                  <strong>Review Lifecycle:</strong> Submitted profiles enter{" "}
                  <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                    SUBMITTED
                  </span>{" "}
                  or{" "}
                  <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                    UNDER_REVIEW
                  </span>{" "}
                  status and remain{" "}
                  <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                    INACTIVE
                  </span>{" "}
                  until approved by ILUMAA SuperAdmin. Providing forged or
                  inaccurate KYC records results in immediate rejection or
                  termination.
                </li>
              </ul>
            </section>

            {/* Section 3 */}
            <section
              id="mlm"
              className="space-y-4 scroll-mt-28 pt-6 border-t border-slate-100"
            >
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <Award size={20} className="text-[#2563eb] shrink-0" />
                3. MLM Network Structure, Tiers &amp; Override Rules
              </h2>
              <p>
                ILUMAA operates a structured, product-backed distribution
                network. Commissions are earned strictly on verified product
                sales, fulfillment volume, and qualified business referrals—never
                merely for recruiting participants.
              </p>

              {/* Partner Tiers Table */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Partner Tiers &amp; Rank Progression
                </div>
                <div className="divide-y divide-slate-100">
                  {tierRanks.map((item) => (
                    <div
                      key={item.tier}
                      className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                    >
                      <div>
                        <p className="font-bold text-slate-900 text-xs">
                          {item.tier}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.scope}
                        </p>
                      </div>
                      <span className="inline-flex self-start sm:self-center px-2.5 py-1 rounded-full bg-blue-50 text-[#2563eb] text-[11px] font-bold">
                        {item.rank}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Generational Schedule */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Standard Generational Commission Schedule (Subject to Active
                  MLM Config)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                  {generationSchedule.map((g) => (
                    <div key={g.gen} className="p-4 space-y-1 border-b border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-xs">
                          {g.gen}
                        </span>
                        <span className="font-mono font-black text-emerald-600 text-xs">
                          {g.rate}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{g.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-500">
                Note: Commission computation follows the platform&apos;s active
                MLM Commission Engine configuration (Generation Priority, Level
                Priority, Highest Wins, or Combined Capped) and level override
                brackets (<span className="font-mono">L0–L4</span>) published in
                your Distributor Portal. ILUMAA reserves the right to revise
                commission percentages and tier thresholds prospectively with
                portal notice.
              </p>
            </section>

            {/* Section 4 */}
            <section
              id="commissions"
              className="space-y-3 scroll-mt-28 pt-6 border-t border-slate-100"
            >
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <Landmark size={20} className="text-[#2563eb] shrink-0" />
                4. Commissions, Business Referrals &amp; Settlements
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>
                  <strong>Attribution &amp; Business Referrals:</strong> When a
                  Business registers on ILumaaStudio or ILUMAA Dashboard using
                  your valid referral code, qualifying subscription or commerce
                  activity is attributed to your partner ledger according to
                  active program rules.
                </li>
                <li>
                  <strong>Settlement &amp; Payouts:</strong> Eligible
                  commissions are settled to your verified bank account after
                  order delivery confirmation, expiry of customer return/refund
                  windows, and deduction of applicable TDS, GST, or platform
                  adjustments.
                </li>
                <li>
                  <strong>Clawbacks &amp; Anti-Manipulation:</strong>{" "}
                  Cancelled orders, chargebacks, returns, or suspected
                  self-referral / circular volume manipulation will result in
                  automatic commission reversal or settlement holds.
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section
              id="territory"
              className="space-y-3 scroll-mt-28 pt-6 border-t border-slate-100"
            >
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <Truck size={20} className="text-[#2563eb] shrink-0" />
                5. Territory Operations, Locked Inventory &amp; SLAs
              </h2>
              <p>
                Distributors are mapped to service zones (North, South, West,
                East, or Central India) based on their registered PIN code.
                Where a Partner utilizes <strong>Lock Inventory</strong> or hub
                stock reservations, the Partner must maintain accurate stock
                records, adhere to dispatch SLAs, and refrain from selling
                counterfeit, expired, or unauthorized goods under the ILUMAA
                brand.
              </p>
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
                <AlertTriangle
                  size={18}
                  className="text-amber-600 shrink-0 mt-0.5"
                />
                <p className="text-xs text-amber-900 leading-relaxed">
                  <strong>No Guaranteed Income:</strong> Earnings in the ILUMAA
                  Distributor Network depend strictly on legitimate product
                  sales, fulfillment performance, and active compliance. ILUMAA
                  does not guarantee fixed profits or passive income.
                </p>
              </div>
            </section>

            {/* Section 6 */}
            <section
              id="termination"
              className="space-y-3 scroll-mt-28 pt-6 border-t border-slate-100"
            >
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2.5">
                <ShieldAlert size={20} className="text-[#2563eb] shrink-0" />
                6. Confidentiality, Suspension &amp; Termination
              </h2>
              <p>
                Partners must treat all customer contact information, merchant
                pricing, downline tree data, and proprietary platform metrics as
                strictly confidential and process personal data only in
                accordance with our{" "}
                <Link
                  to="/privacy"
                  className="text-[#2563eb] font-semibold hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                ILUMAA may place an account on{" "}
                <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                  SUSPENDED
                </span>{" "}
                or{" "}
                <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                  TERMINATED
                </span>{" "}
                status for breach of this Agreement, KYC fraud, unauthorized
                brand claims, or spam/abusive solicitation. Upon termination,
                unvested or disputed commissions may be forfeited, while
                undisputed verified balances will be settled after final audit.
              </p>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                <Scale size={18} className="text-[#2563eb] shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Governing Law &amp; Jurisdiction:</strong> This
                  Agreement is governed by the laws of India, including the
                  Consumer Protection (Direct Selling) Rules, 2021 where
                  applicable, and disputes shall be subject to the exclusive
                  jurisdiction of competent courts in India.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 pt-1">
                <ShieldCheck size={16} />
                <span>
                  Electronic acceptance during Distributor Registration
                  constitutes a legally binding signature.
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
