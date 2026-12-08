import React, { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { getActiveAnnouncements } from "../api/announcementService";
import BecomePartnerModal from "./modals/BecomePartnerModal";
import { useCurrency } from "../context/CurrencyContext";

function TopBar() {
  const [announcements, setAnnouncements] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const { currency, setCurrency, supportedCurrencies, ratesLoading } =
    useCurrency();

  // Fetch announcements
  useEffect(() => {
    const loadAnnouncements = async () => {
      const response = await getActiveAnnouncements();

      setAnnouncements(Array.isArray(response) ? response : []);
    };

    loadAnnouncements();
  }, []);

  // Show announcements one by one
  useEffect(() => {
    if (announcements.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        return (prevIndex + 1) % announcements.length;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [announcements]);

  const currentAnnouncement =
    announcements.length > 0 ? announcements[currentIndex] : null;

  return (
    <div className="bg-[#1e293b] text-white text-xs border-b border-slate-700/50 py-1.5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left Promo Message */}
        <div className="flex items-center gap-3 font-medium min-w-0">
          <div className="overflow-hidden min-w-0">
            <span
              key={currentAnnouncement?._id || currentIndex}
              className="text-gray-300 block truncate animate-[fadeIn_0.5s_ease-in-out]"
            >
              {currentAnnouncement?.description || "Welcome to ILUMAA Studio!"}
            </span>
          </div>
        </div>

        {/* Right Links & Selectors */}
        <div className="hidden md:flex items-center gap-5 text-slate-300 text-[11px]">
          <a href="/track-order" className="hover:text-white transition-colors">
            Track Order
          </a>

          <span className="text-slate-600">|</span>

          <a href="/help" className="hover:text-white transition-colors">
            Help Center
          </a>

          <span className="text-slate-600">|</span>

          <button
            type="button"
            onClick={() => setPartnerModalOpen(true)}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Become a Partner
          </button>

          <span className="text-slate-600">|</span>
          <a
            href="/business-pricing"
            className="hover:text-white transition-colors"
          >
            Pricing
          </a>

          <span className="text-slate-600">|</span>

          <a
            href="/store-template"
            className="hover:text-white transition-colors"
          >
            Store Template
          </a>

          <span className="text-slate-600">|</span>
          {/* Global Currency Selector */}
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Select global platform currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              disabled={ratesLoading && currency === "INR" ? false : false}
              className="bg-slate-800 text-slate-100 border border-slate-700 rounded-md px-2 py-0.5 text-[11px] font-semibold outline-none hover:border-slate-500 focus:border-blue-400 transition cursor-pointer"
            >
              {supportedCurrencies.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                  className="bg-slate-900 text-white"
                >
                  {item.code} ({item.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <BecomePartnerModal
        open={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
      />
    </div>
  );
}

export default TopBar;
