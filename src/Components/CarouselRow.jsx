import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Reusable horizontal carousel container with responsive floating Left/Right
 * navigation buttons positioned over the product/service cards.
 */
function CarouselRow({
  children,
  trackClassName = "flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2 px-1",
  externalRef = null,
  onScroll: parentOnScroll = null,
  ariaLabel = "Horizontal items carousel",
}) {
  const internalRef = useRef(null);
  const trackRef = externalRef || internalRef;

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
  }, [trackRef]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateScrollState();
    const rafId = requestAnimationFrame(updateScrollState);

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }

    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [trackRef, updateScrollState, children]);

  const handleScroll = (e) => {
    updateScrollState();
    if (parentOnScroll) parentOnScroll(e);
  };

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative group/carousel" role="region" aria-label={ariaLabel}>
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByStep("left")}
          aria-label="Scroll items left"
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg text-slate-800 hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>
      )}

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByStep("right")}
          aria-label="Scroll items right"
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg text-slate-800 hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          <ChevronRight size={18} />
        </button>
      )}

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className={`${trackClassName} [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`}
      >
        {children}
      </div>
    </div>
  );
}

export default CarouselRow;
