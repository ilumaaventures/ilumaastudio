import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Package,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  RECENTLY_VIEWED_EVENT,
  clearRecentlyViewed,
  getRecentlyViewed,
  removeRecentlyViewed,
} from "../../../utils/recentlyViewed";
import { useCurrency } from "../../../context/CurrencyContext";

const TYPE_META = {
  product: {
    label: "Product",
    badgeClass: "bg-blue-50 text-[#2563eb] border-blue-200/80",
    ctaLabel: "View Product",
    icon: Package,
  },
  service: {
    label: "Service",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    ctaLabel: "Book Service",
    icon: Briefcase,
  },
  business: {
    label: "Store",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    ctaLabel: "Visit Store",
    icon: Building2,
  },
};

export default function RecentlyViewedSection() {
  const scrollRef = useRef(null);
  const { formatPrice } = useCurrency();
  const [allItems, setAllItems] = useState(() => getRecentlyViewed("all"));
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const sync = () => setAllItems(getRecentlyViewed("all"));
    window.addEventListener(RECENTLY_VIEWED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const counts = useMemo(() => {
    return {
      all: allItems.length,
      product: allItems.filter((i) => i.type === "product").length,
      service: allItems.filter((i) => i.type === "service").length,
      business: allItems.filter((i) => i.type === "business").length,
    };
  }, [allItems]);

  const visibleItems = useMemo(() => {
    if (activeTab === "all") return allItems;
    return allItems.filter((i) => i.type === activeTab);
  }, [allItems, activeTab]);

  if (allItems.length === 0) return null;

  const handleScroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-[#2563eb] flex items-center justify-center shrink-0">
              <Clock size={18} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Recently Viewed
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Pick up where you left off across products, services &amp; brand
                stores
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs cursor-pointer"
                aria-label="Scroll recently viewed left"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleScroll("right")}
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs cursor-pointer"
                aria-label="Scroll recently viewed right"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Cards */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-3.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {visibleItems.map((item) => {
            const meta = TYPE_META[item.type] || TYPE_META.product;
            const TypeIcon = meta.icon;
            {
              console.log("recently ", item);
            }
            return (
              <div
                key={`${item.type}-${item.id}`}
                className="group relative w-[220px] sm:w-[240px] shrink-0 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-blue-200 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                <Link to={item.url} className="block flex-1">
                  {/* Image */}
                  <div className="relative h-36 bg-slate-100 overflow-hidden flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <TypeIcon size={28} className="text-slate-300" />
                    )}

                    <span
                      className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border backdrop-blur-xs ${meta.badgeClass}`}
                    >
                      <TypeIcon size={10} />
                      {meta.label}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-3.5 space-y-1.5">
                    {item.category && (
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                        {item.category}
                      </p>
                    )}
                    <h3 className="text-xs font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </Link>

                {/* Footer */}
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  {item.type === "business" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 truncate">
                      <MapPin size={11} className="text-emerald-600 shrink-0" />
                      {item.location || "Verified Store"}
                    </span>
                  ) : (
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-black text-slate-900">
                        {formatPrice(item.price || 0)}
                      </span>
                      {item.rating > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600">
                          <Star
                            size={10}
                            className="fill-amber-400 text-amber-400"
                          />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  )}

                  <Link
                    to={item.url}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#2563eb] hover:underline shrink-0"
                  >
                    <span>{meta.ctaLabel.split(" ")[0]}</span>
                    <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
