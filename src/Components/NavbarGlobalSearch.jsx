import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Clock,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { globalSearch, resolveImageUrl } from "../api/storeApi";

const RECENT_STORAGE_KEY = "ilumaa_recent_searches";
const DEBOUNCE_DELAY_MS = 350;

const DEFAULT_SUGGESTIONS = [
  "Gift Hampers",
  "Corporate Gifting",
  "Home Decor",
  "Event Planning",
  "Beauty & Wellness",
  "Electronics",
];

const readRecentSearches = () => {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
};

const saveRecentSearch = (term) => {
  const clean = String(term || "").trim();
  if (!clean) return readRecentSearches();
  const next = [
    clean,
    ...readRecentSearches().filter(
      (item) => item.toLowerCase() !== clean.toLowerCase(),
    ),
  ].slice(0, 5);
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
};

const formatInr = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

export default function NavbarGlobalSearch({
  searchTerm,
  setSearchTerm,
  placeholder,
  defaultScope = "all",
  onAfterNavigate,
}) {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() =>
    readRecentSearches(),
  );
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchData, setSearchData] = useState({
    suggestions: DEFAULT_SUGGESTIONS,
    results: { products: [], services: [], businesses: [] },
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search effect with AbortController
  useEffect(() => {
    const trimmed = searchTerm.trim();

    if (!trimmed) {
      setLoading(false);
      setHighlightedIndex(-1);
      setSearchData({
        suggestions: DEFAULT_SUGGESTIONS,
        results: { products: [], services: [], businesses: [] },
      });
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await globalSearch(
          { q: trimmed, type: "all", limit: 3 },
          controller.signal,
        );
        setSearchData({
          suggestions: Array.isArray(res?.suggestions)
            ? res.suggestions.slice(0, 4)
            : [],
          results: {
            products: res?.results?.products || [],
            services: res?.results?.services || [],
            businesses: res?.results?.businesses || [],
          },
        });
        setHighlightedIndex(-1);
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          setSearchData((prev) => ({
            ...prev,
            results: { products: [], services: [], businesses: [] },
          }));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, DEBOUNCE_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm]);

  // Unified flat list capped to 6 items so dropdown never needs a scrollbar
  const flatItems = useMemo(() => {
    return [
      ...searchData.results.products,
      ...searchData.results.services,
      ...searchData.results.businesses,
    ].slice(0, 6);
  }, [searchData.results]);

  const navigateToResult = (item) => {
    if (!item?.redirectUrl) return;
    setRecentSearches(saveRecentSearch(searchTerm.trim() || item.title));
    setIsOpen(false);
    setHighlightedIndex(-1);
    navigate(item.redirectUrl);
    if (onAfterNavigate) onAfterNavigate();
  };

  const navigateToListing = (termToSearch) => {
    const clean = String(termToSearch || searchTerm).trim();
    if (!clean) return;
    setRecentSearches(saveRecentSearch(clean));
    setIsOpen(false);
    setHighlightedIndex(-1);

    const encoded = encodeURIComponent(clean);
    if (defaultScope === "service") {
      navigate(`/services?search=${encoded}`);
    } else if (defaultScope === "business") {
      navigate(`/store?search=${encoded}`);
    } else {
      navigate(`/productlisting?search=${encoded}`);
    }
    if (onAfterNavigate) onAfterNavigate();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (highlightedIndex >= 0 && flatItems[highlightedIndex]) {
      navigateToResult(flatItems[highlightedIndex]);
      return;
    }
    navigateToListing(searchTerm);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
      inputRef.current?.blur();
      return;
    }
    if (!flatItems.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? flatItems.length - 1 : prev - 1,
      );
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchTerm(suggestion);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const clearRecent = (e) => {
    e.stopPropagation();
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setRecentSearches([]);
  };

  const hasQuery = searchTerm.trim().length > 0;

  return (
    <div ref={containerRef} className="relative flex-1 max-w-xl">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          size={16}
          className="absolute left-3.5 text-slate-400 pointer-events-none"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          placeholder={placeholder || "Search anything on ILUMAA..."}
          value={searchTerm}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full bg-slate-50 border border-slate-200 rounded-full pl-9 pr-16 py-1.5 sm:py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2563eb] focus:bg-white transition-all shadow-2xs"
        />

        <div className="absolute right-2.5 flex items-center gap-1">
          {loading && (
            <Loader2
              size={14}
              className="animate-spin text-[#2563eb]"
              aria-label="Searching"
            />
          )}
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setHighlightedIndex(-1);
                inputRef.current?.focus();
              }}
              className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="submit"
            className="p-1 rounded-full text-slate-400 hover:text-[#2563eb] transition-colors cursor-pointer"
            title="Search"
          >
            <Search size={14} />
          </button>
        </div>
      </form>

      {/* Compact Dropdown Panel (no scrollbar) */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
          <div className="divide-y divide-slate-100">
            {/* Empty Query: Recent + Popular Suggestions */}
            {!hasQuery && (
              <div className="p-3 space-y-2.5">
                {recentSearches.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> Recent
                      </span>
                      <button
                        type="button"
                        onMouseDown={clearRecent}
                        className="text-slate-400 hover:text-rose-500 font-bold cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSuggestionClick(item);
                          }}
                          className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2563eb] text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Suggestions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {searchData.suggestions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSuggestionClick(item);
                        }}
                        className="px-2.5 py-1 rounded-full bg-blue-50/70 hover:bg-blue-100 text-[#2563eb] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Autocomplete Suggestions while typing */}
            {hasQuery && searchData.suggestions.length > 0 && (
              <div className="px-3 py-2 bg-slate-50/50 flex flex-wrap items-center gap-1.5">
                {searchData.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuggestionClick(s);
                    }}
                    className="px-2 py-0.5 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-[#2563eb] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Unified Flat Results (no category/type labels) */}
            {hasQuery && flatItems.length > 0 && (
              <div className="divide-y divide-slate-100/80">
                {flatItems.map((item, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const imgSrc = item.image ? resolveImageUrl(item.image) : "";
                  const formattedPrice = formatInr(item.price);

                  return (
                    <button
                      key={`${item.type}-${item.id}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        navigateToResult(item);
                      }}
                      className={`w-full px-3 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                        isHighlighted ? "bg-blue-50/90" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/70 overflow-hidden flex items-center justify-center shrink-0">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <Search size={13} className="text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="text-[11px] text-slate-500 truncate">
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {formattedPrice && (
                          <span className="text-xs font-extrabold text-slate-900">
                            {formattedPrice}
                          </span>
                        )}
                        <ArrowUpRight size={13} className="text-slate-400" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Empty / No Match State */}
            {hasQuery && !loading && flatItems.length === 0 && (
              <div className="px-3 py-3.5 text-center">
                <p className="text-xs font-semibold text-slate-500">
                  No results found for &ldquo;{searchTerm.trim()}&rdquo;
                </p>
              </div>
            )}

            {/* Footer View All Action */}
            {hasQuery && flatItems.length > 0 && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  navigateToListing(searchTerm);
                }}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-blue-50 text-xs font-bold text-[#2563eb] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>
                  View all results for &ldquo;{searchTerm.trim()}&rdquo;
                </span>
                <ArrowUpRight size={13} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
