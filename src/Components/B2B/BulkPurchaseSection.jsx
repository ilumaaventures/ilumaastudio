import React, { useState, useMemo } from "react";
import {
  Package,
  FileText,
  ChevronDown,
  Sparkles,
  Check,
  Plus,
  Minus,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Building2,
  Info,
  ArrowRight,
  TrendingDown,
  AlertCircle,
  Calculator,
} from "lucide-react";
import toast from "react-hot-toast";
import { calculateVolumeTiers, calculatePriceForQuantity } from "./rfqUtils";
import RfqModal from "./RfqModal";

export default function BulkPurchaseSection({
  product,
  basePrice = 0,
  onAddToCart,
  className = "",
}) {
  const bpConfig = product?.bulkPurchasing || {};

  // Check if bulk purchasing is allowed for this product
  const isAllowed = Boolean(
    bpConfig.enabled ||
    bpConfig.purchaseType === "Bulk" ||
    bpConfig.purchaseType === "Hybrid" ||
    bpConfig.purchaseType === "RFQ" ||
    product?.allowBulkPurchasing ||
    product?.isBulkAllowed
  );

  const initialMoq = Math.max(
    1,
    Number(bpConfig.moq || product?.moq || product?.minimumOrderQuantity) || 20
  );
  const baseUnit = bpConfig.unitConfig?.baseUnit || "Pcs";
  const orderIncrement = Math.max(1, Number(bpConfig.orderIncrement) || 1);
  const enableDirectBulk = bpConfig.enableDirectBulkPurchase !== false;
  const enableRfq = bpConfig.enableRfq !== false;

  const [isExpanded, setIsExpanded] = useState(true);
  const [rawQtyInput, setRawQtyInput] = useState(String(initialMoq));
  const [isRfqOpen, setIsRfqOpen] = useState(false);

  const currentBasePrice = Math.max(0, Number(basePrice) || 0);

  // Compute Volume Pricing Tiers: Use DB tiers if configured, otherwise calculate standard brackets
  const tiers = useMemo(() => {
    if (Array.isArray(bpConfig.tiers) && bpConfig.tiers.length > 0) {
      return bpConfig.tiers.map((t, idx) => {
        const minQty = Number(t.minQuantity) || initialMoq;
        const maxQty =
          t.maxQuantity !== null &&
          t.maxQuantity !== undefined &&
          t.maxQuantity !== ""
            ? Number(t.maxQuantity)
            : null;
        let unitPrice = Number(t.pricePerUnit);
        let disc = Number(t.discountPercent) || 0;
        if (!unitPrice && currentBasePrice > 0) {
          unitPrice = Math.round(currentBasePrice * (1 - disc / 100));
        } else if (!disc && currentBasePrice > 0 && unitPrice < currentBasePrice) {
          disc = Math.round(
            ((currentBasePrice - unitPrice) / currentBasePrice) * 100
          );
        }
        return {
          id: `tier-db-${idx}`,
          minQty,
          maxQty,
          label: maxQty ? `${minQty} - ${maxQty} ${baseUnit}` : `${minQty}+ ${baseUnit}`,
          badge:
            idx === 0
              ? "Starter Bulk"
              : maxQty === null
              ? "Enterprise Mega"
              : "Wholesale Value",
          discountPercent: Math.max(0, disc),
          unitPrice: unitPrice || currentBasePrice,
          basePrice: currentBasePrice,
          savingsPerUnit: Math.max(
            0,
            currentBasePrice - (unitPrice || currentBasePrice)
          ),
          isPopular: idx === 1,
        };
      });
    }
    return calculateVolumeTiers(currentBasePrice, initialMoq);
  }, [bpConfig.tiers, currentBasePrice, initialMoq, baseUnit]);

  // Per-unit price at MOQ (Starter bulk tier price)
  const moqTier = tiers[0] || null;
  const moqUnitPrice = moqTier?.unitPrice || currentBasePrice;

  // Background dynamic calculation for customer's manually entered quantity
  const calculation = useMemo(
    () =>
      calculatePriceForQuantity(
        rawQtyInput,
        currentBasePrice,
        initialMoq,
        tiers
      ),
    [rawQtyInput, currentBasePrice, initialMoq, tiers]
  );

  const effectiveUnitPrice = calculation.unitPrice;
  const currentQty = calculation.quantity;
  const totalPrice = calculation.totalPrice;
  const totalSavings = calculation.totalSavings;
  const isBelowMoq = calculation.isBelowMoq;

  if (!isAllowed) {
    return null;
  }

  // Handle manual quantity text input
  const handleInputChange = (e) => {
    const val = e.target.value;
    if (val === "" || /^\d+$/.test(val)) {
      setRawQtyInput(val);
    }
  };

  const handleStepQty = (multiplier) => {
    const step = orderIncrement > 1 ? orderIncrement : 5;
    const current = parseInt(rawQtyInput, 10) || initialMoq;
    const nextVal = Math.max(1, current + multiplier * step);
    setRawQtyInput(String(nextVal));
  };

  const handleSetToMoq = () => {
    setRawQtyInput(String(initialMoq));
    toast.success(`Set quantity to Minimum Order Quantity (${initialMoq} ${baseUnit})`);
  };

  const handleAddBulkToCart = () => {
    if (isBelowMoq || currentQty <= 0) {
      toast.error(
        `Minimum Order Quantity (MOQ) for wholesale pricing is ${initialMoq} ${baseUnit}.`
      );
      return;
    }

    if (onAddToCart) {
      onAddToCart({
        product: {
          ...product,
          price: effectiveUnitPrice,
          originalPrice: currentBasePrice,
          isBulkTier: true,
          bulkTierDiscount: calculation.discountPercent,
          bulkMoq: initialMoq,
        },
        quantity: currentQty,
      });
      toast.success(
        `Added ${currentQty} ${baseUnit} to cart @ ₹${(Number(effectiveUnitPrice) || 0).toLocaleString(
          "en-IN"
        )}/pc with ${calculation.discountPercent || 0}% bulk discount! 🛍️`
      );
    }
  };

  return (
    <div
      className={`rounded-3xl border border-emerald-200/90 bg-white overflow-hidden shadow-xs transition-all duration-300 ${className}`}
    >
      {/* ========================================================
          1. ACCORDION HEADER (OPEN / COLLAPSE TRIGGER)
      ========================================================= */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full p-4 sm:p-5 flex items-center justify-between text-left transition-colors hover:bg-emerald-50/40 cursor-pointer select-none"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-2xs">
            <Package size={20} strokeWidth={2.2} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                Bulk Purchase & Wholesale Pricing
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                Wholesale Active
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium flex-wrap">
              <span>
                Minimum Order Quantity (MOQ): <strong>{initialMoq} {baseUnit}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-emerald-700 font-extrabold">
                MOQ Price: ₹{(Number(moqUnitPrice) || 0).toLocaleString("en-IN")}/pc
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-3">
          <span className="hidden sm:inline-block text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            {isExpanded ? "Collapse Details" : "View Volume Tiers & RFQ"}
          </span>

          <div
            className={`w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-transform duration-300 ${
              isExpanded ? "rotate-180 bg-emerald-100 text-emerald-700" : ""
            }`}
          >
            <ChevronDown size={18} />
          </div>
        </div>
      </button>

      {/* ========================================================
          2. COLLAPSIBLE ACCORDION BODY
      ========================================================= */}
      {isExpanded && (
        <div className="border-t border-emerald-100/90 p-4 sm:p-6 bg-gradient-to-b from-emerald-50/30 to-white space-y-6 animate-in slide-in-from-top-2 duration-200">
          {/* ========================================================
              PART 2: MANUAL QUANTITY ENTRY & REAL-TIME BACKGROUND CALCULATOR
          ========================================================= */}
          {enableDirectBulk && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                    <Calculator size={14} className="text-emerald-600" />
                    Enter Quantity (Real-Time Auto Calculate)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Minimum order quantity is <strong>{initialMoq} {baseUnit.toLowerCase()}</strong>. Price per piece recalculates dynamically.
                  </p>
                </div>

                {/* Quantity Controls with Direct Typing */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                    <button
                      type="button"
                      onClick={() => handleStepQty(-1)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
                      title={`Decrease quantity by ${orderIncrement > 1 ? orderIncrement : 5}`}
                    >
                      <Minus size={13} />
                    </button>

                    <input
                      type="text"
                      inputMode="numeric"
                      value={rawQtyInput}
                      onChange={handleInputChange}
                      placeholder={String(initialMoq)}
                      className="w-20 text-center text-sm font-black text-slate-900 bg-transparent outline-none focus:ring-1 focus:ring-emerald-500 rounded"
                    />

                    <button
                      type="button"
                      onClick={() => handleStepQty(1)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
                      title={`Increase quantity by ${orderIncrement > 1 ? orderIncrement : 5}`}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Below MOQ Warning Banner with Quick Fix */}
              {isBelowMoq && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-xs text-amber-800">
                    <AlertCircle size={16} className="text-amber-600 shrink-0" />
                    <span>
                      Minimum Order Quantity (MOQ) is{" "}
                      <strong>{initialMoq} {baseUnit}</strong>. You entered{" "}
                      <strong>{currentQty || 0} {baseUnit}</strong> (Need{" "}
                      <strong>{calculation.missingForMoq} more</strong> to unlock
                      wholesale pricing).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSetToMoq}
                    className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    Set to MOQ ({initialMoq} {baseUnit})
                  </button>
                </div>
              )}

              {/* Calculations Breakdown Grid */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block font-medium">
                    Entered Quantity
                  </span>
                  <span className="font-extrabold text-sm text-slate-900">
                    {currentQty || 0} {baseUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-medium">
                    {isBelowMoq ? "Standard Retail Price" : "Calculated Unit Price"}
                  </span>
                  <span
                    className={`font-extrabold text-sm ${
                      isBelowMoq ? "text-slate-700" : "text-emerald-600"
                    }`}
                  >
                    ₹{(Number(effectiveUnitPrice) || 0).toLocaleString("en-IN")}/pc
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-medium">
                    Total Savings
                  </span>
                  <span
                    className={`font-extrabold text-sm ${
                      isBelowMoq ? "text-slate-400" : "text-emerald-600"
                    }`}
                  >
                    {isBelowMoq
                      ? "₹0 (MOQ required)"
                      : `₹${(Number(totalSavings) || 0).toLocaleString("en-IN")} (${calculation.discountPercent || 0}% OFF)`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-medium">
                    Total Bulk Amount
                  </span>
                  <span className="font-black text-base text-slate-900">
                    ₹{(Number(totalPrice) || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Direct Add Bulk Order to Cart CTA */}
              <button
                type="button"
                onClick={handleAddBulkToCart}
                disabled={isBelowMoq || currentQty <= 0}
                className={`w-full py-3.5 px-6 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                  isBelowMoq || currentQty <= 0
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white shadow-md shadow-emerald-500/20"
                }`}
              >
                <ShoppingCart size={16} />
                <span>
                  {isBelowMoq
                    ? `Enter at least ${initialMoq} ${baseUnit} (MOQ) to Order Bulk`
                    : `Add Volume Order to Cart (${currentQty} ${baseUnit} @ ₹${(Number(effectiveUnitPrice) || 0).toLocaleString(
                        "en-IN"
                      )}/pc)`}
                </span>
              </button>
            </div>
          )}

          {/* ========================================================
              PART 3: PROFESSIONAL RFQ (REQUEST FOR QUOTATION) BANNER
          ========================================================= */}
          {enableRfq && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
              <div className="space-y-1 max-w-lg">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30 text-[10px] font-black uppercase tracking-wider">
                    Enterprise & Corporate RFQ
                  </span>
                  <span className="text-[11px] text-blue-200">
                    100+ Units / Custom Branding
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-black tracking-tight text-white">
                  Need 100+ Units or Custom Corporate Branding?
                </h4>
                <p className="text-xs text-blue-100/90 leading-relaxed">
                  Submit an official Request for Quotation (RFQ). Receive signed
                  manufacturer proforma invoices, custom box embossing, GST ITC
                  credits, and dedicated corporate support.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRfqOpen(true)}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-blue-50 text-blue-900 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-98 cursor-pointer shrink-0"
              >
                <FileText size={16} className="text-blue-600" />
                <span>Request Custom Quotation (RFQ)</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* RFQ MODAL POPUP */}
      <RfqModal
        isOpen={isRfqOpen}
        onClose={() => setIsRfqOpen(false)}
        product={product}
        selectedQuantity={Math.max(initialMoq, currentQty || initialMoq)}
        unitPrice={effectiveUnitPrice}
        basePrice={currentBasePrice}
        discountPercent={calculation.discountPercent}
      />
    </div>
  );
}
