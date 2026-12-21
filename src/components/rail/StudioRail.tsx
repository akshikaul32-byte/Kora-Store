import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types/product";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/context/OverlayContext";
import { formatINR, cn } from "@/lib/utils";

interface StudioRailProps {
  products: Product[];
}

export function StudioRail({ products }: StudioRailProps) {
  const prefersReduced = useReducedMotion();
  const { addToCart } = useStore();
  const { openCartDrawer, openQuickView } = useOverlay();

  const [filterCat, setFilterCat] = useState<"all" | "men" | "women" | "streetwear">("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"front" | "back">("front");
  const [selectedVariantMap, setSelectedVariantMap] = useState<Record<string, number>>({});
  const [tagSwingKey, setTagSwingKey] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const visible =
    filterCat === "all" ? products : products.filter((p) => p.category === filterCat);
  const safeIndex = Math.min(activeIndex, Math.max(0, visible.length - 1));
  const activeProduct = visible[safeIndex] ?? visible[0];

  if (!activeProduct) return null;

  const activeVariantIdx = selectedVariantMap[activeProduct.id] ?? 0;
  const activeVariant =
    activeProduct.variants[activeVariantIdx] ?? activeProduct.variants[0];

  const selectIndex = (idx: number) => {
    const clamped = (idx + visible.length) % visible.length;
    setActiveIndex(clamped);
    setViewMode("front");
    setTagSwingKey((k) => k + 1);
  };

  const selectVariant = (productId: string, variantIdx: number) => {
    setSelectedVariantMap((prev) => ({ ...prev, [productId]: variantIdx }));
    setTagSwingKey((k) => k + 1);
  };

  const handleQuickAdd = () => {
    const defaultSize = activeProduct.sizes.includes("M")
      ? "M"
      : activeProduct.sizes[0];
    addToCart(activeProduct.id, activeVariant.id, defaultSize, 1);
    toast.success(`Added ${activeProduct.name} (${defaultSize}) to bag.`);
    openCartDrawer();
  };

  return (
    <section
      aria-labelledby="studio-rail-heading"
      className="bg-card border border-line rounded-bento p-5 sm:p-8 lg:p-10 shadow-soft overflow-hidden"
    >
      {/* Top bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1.5 inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            Interactive rack · {visible.length} pieces
          </p>
          <h2
            id="studio-rail-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight"
          >
            On the rail.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category segmented filter */}
          <div
            className="inline-flex p-1 rounded-full bg-studio border border-line"
            role="tablist"
            aria-label="Filter rail garments"
          >
            {(
              [
                { value: "all", label: "All" },
                { value: "men", label: "Men" },
                { value: "women", label: "Women" },
                { value: "streetwear", label: "Streetwear" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={filterCat === tab.value}
                onClick={() => {
                  setFilterCat(tab.value);
                  setActiveIndex(0);
                  setViewMode("front");
                }}
                className={cn(
                  "h-8 px-3.5 rounded-full text-xs font-semibold transition-colors",
                  filterCat === tab.value
                    ? "bg-card text-ink shadow-soft"
                    : "text-ink-secondary hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Front / Back toggle pill (Roobinium signature) */}
          <div className="inline-flex p-1 rounded-full bg-studio border border-line">
            <button
              type="button"
              onClick={() => setViewMode("front")}
              aria-pressed={viewMode === "front"}
              className={cn(
                "h-8 px-3.5 rounded-full text-xs font-semibold transition-colors",
                viewMode === "front"
                  ? "bg-ink text-white"
                  : "text-ink-secondary hover:text-ink",
              )}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setViewMode("back")}
              aria-pressed={viewMode === "back"}
              className={cn(
                "h-8 px-3.5 rounded-full text-xs font-semibold transition-colors",
                viewMode === "back"
                  ? "bg-ink text-white"
                  : "text-ink-secondary hover:text-ink",
              )}
            >
              {activeProduct.backImage ? "Back" : "Spec"}
            </button>
          </div>
          {activeProduct.backImage && (
            <button
              type="button"
              onClick={() => openQuickView(activeProduct.id)}
              className="h-10 px-3.5 rounded-full border border-line-control bg-card text-xs font-semibold text-ink hover:bg-studio transition-colors"
            >
              Spec sheet
            </button>
          )}
        </div>
      </div>

      {/* Desktop interactive studio rack */}
      <div className="hidden lg:block relative pt-8 pb-4">
        {/* Continuous horizontal charcoal rack rod */}
        <div
          className="absolute top-[52px] left-12 right-12 h-[2px] bg-ink rounded-full"
          aria-hidden="true"
        >
          <span className="absolute left-0 -top-2 w-[2px] h-5 bg-ink rounded-full" />
          <span className="absolute right-0 -top-2 w-[2px] h-5 bg-ink rounded-full" />
        </div>

        {/* Left / Right rail buttons */}
        <button
          type="button"
          onClick={() => selectIndex(safeIndex - 1)}
          aria-label="Previous garment on rail"
          className="absolute left-0 top-[42%] -translate-y-1/2 z-20 w-11 h-11 rounded-full liquid-glass-float text-ink hover:bg-ink hover:text-white transition-colors flex items-center justify-center"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => selectIndex(safeIndex + 1)}
          aria-label="Next garment on rail"
          className="absolute right-0 top-[42%] -translate-y-1/2 z-20 w-11 h-11 rounded-full liquid-glass-float text-ink hover:bg-ink hover:text-white transition-colors flex items-center justify-center"
        >
          <ChevronRight size={18} />
        </button>

        {/* Garment slots */}
        <div className="grid grid-cols-5 gap-4 items-start px-14 pt-6">
          {visible.map((product, idx) => {
            const isActive = idx === safeIndex;
            const vIdx = selectedVariantMap[product.id] ?? 0;
            const variant = product.variants[vIdx] ?? product.variants[0];
            const frontSrc = variant.image ?? product.image;
            const backSrc = variant.backImage ?? product.backImage;
            const showBack = isActive && viewMode === "back" && Boolean(backSrc);
            const showSpec = isActive && viewMode === "back" && !backSrc;

            return (
              <div key={product.id} className="relative flex flex-col items-center">
                {/* Vertical hanger hook connector */}
                <span
                  className={cn(
                    "w-[1.5px] h-5 -mt-6 mb-1 transition-colors",
                    isActive ? "bg-accent" : "bg-ink/40",
                  )}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => selectIndex(idx)}
                  aria-pressed={isActive}
                  aria-label={`Inspect ${product.name}, ${formatINR(product.price)}`}
                  className={cn(
                    "w-full rounded-card overflow-hidden border transition-all duration-300 text-left bg-studio aspect-[3/4] relative",
                    isActive
                      ? "border-accent shadow-garment scale-[1.05] opacity-100 z-10"
                      : "border-line scale-[0.91] opacity-65 hover:opacity-90",
                  )}
                >
                  {showSpec ? (
                    <div className="w-full h-full p-4 flex flex-col justify-between bg-canvas">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                        NO. {product.number} · SPEC
                      </span>
                      <div className="h-28 rounded-xl overflow-hidden border border-line bg-studio">
                        <img
                          src={frontSrc}
                          alt={`${product.fabric} weave`}
                          className="w-full h-full object-cover scale-[2.4]"
                        />
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-ink">{product.fabric}</p>
                        <p className="text-ink-secondary">{product.gsm} · {product.fit}</p>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={showBack ? backSrc : frontSrc}
                      alt={`${product.name} in ${variant.name} ${showBack ? "back" : "front"} view`}
                      className="w-full h-full object-cover transition-transform duration-300"
                    />
                  )}
                </button>

                <div className="mt-4 text-center">
                  <p
                    className={cn(
                      "text-[11px] font-semibold tabular-nums mb-0.5",
                      isActive ? "text-accent-aa" : "text-ink-muted",
                    )}
                  >
                    {product.number}
                  </p>
                  <p
                    className={cn(
                      "font-display text-xs font-medium line-clamp-1",
                      isActive ? "text-ink" : "text-ink-secondary",
                    )}
                  >
                    {product.name}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile native horizontal snap-scroll rail */}
      <div
        ref={scrollContainerRef}
        className="lg:hidden flex gap-3 overflow-x-auto snap-x snap-mandatory pt-6 pb-2 no-scrollbar -mx-2 px-2"
        aria-label="Scrollable garment rail"
      >
        {visible.map((product, idx) => {
          const isActive = idx === safeIndex;
          const vIdx = selectedVariantMap[product.id] ?? 0;
          const variant = product.variants[vIdx] ?? product.variants[0];
          const frontSrc = variant.image ?? product.image;
          const backSrc = variant.backImage ?? product.backImage;
          const showBack = isActive && viewMode === "back" && Boolean(backSrc);
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => selectIndex(idx)}
              className={cn(
                "snap-center shrink-0 w-[68vw] max-w-[260px] rounded-card overflow-hidden border bg-studio aspect-[3/4] relative transition-all",
                isActive ? "border-accent shadow-soft" : "border-line opacity-80",
              )}
            >
              <img
                src={showBack ? backSrc : frontSrc}
                alt={`${product.name} in ${variant.name}`}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-card/95 border border-line text-[11px] font-semibold tabular-nums text-ink">
                NO. {product.number}
              </span>
            </button>
          );
        })}
      </div>

      {/* Signature Hang-Tag Spec Bar + Quick Controls */}
      <div className="mt-6 pt-6 border-t border-line grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Tactile dangling paper hang-tag */}
          <motion.div
            key={`${activeProduct.id}-${tagSwingKey}`}
            initial={prefersReduced ? undefined : { rotate: -3.5 }}
            animate={prefersReduced ? undefined : { rotate: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            className="hang-tag rounded-tag px-4 pt-6 pb-3.5 w-full sm:w-52 shrink-0 origin-top"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted mb-1">
              <span>NO. {activeProduct.number}</span>
              <span>{activeProduct.gsm}</span>
            </div>
            <p className="font-display text-sm font-medium text-ink truncate">
              {activeProduct.fabric}
            </p>
            <p className="text-xs text-ink-secondary mt-0.5">
              {activeVariant.name} · {activeProduct.fit}
            </p>
          </motion.div>

          {/* Info & hanging-tag colorway buttons */}
          <div className="min-w-0 pr-14 sm:pr-0">
            <h3 className="font-display text-xl sm:text-2xl font-medium text-ink tracking-tight">
              {activeProduct.name}
            </h3>
            <p className="text-sm text-ink-secondary mt-1 line-clamp-2 max-w-lg">
              {activeProduct.subtitle} — {activeProduct.modelInfo}.
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3" role="group" aria-label="Switch garment color">
              {activeProduct.variants.map((v, vIdx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => selectVariant(activeProduct.id, vIdx)}
                  aria-pressed={vIdx === activeVariantIdx}
                  className={cn(
                    "h-9 px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-2 transition-colors",
                    vIdx === activeVariantIdx
                      ? "border-accent bg-accent-soft text-accent-aa"
                      : "border-line-control bg-card text-ink hover:bg-studio",
                  )}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-ink/30"
                    style={{ backgroundColor: v.hex }}
                  />
                  {v.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Price + Primary CTA */}
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <div className="mr-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Price (incl. GST)
            </p>
            <p className="font-display text-2xl font-semibold text-ink tabular-nums">
              {formatINR(activeProduct.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            className="h-12 px-6 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center gap-2"
          >
            <ShoppingBag size={16} /> Add to bag
          </button>
          <button
            type="button"
            onClick={() => openQuickView(activeProduct.id)}
            className="h-12 px-5 rounded-full border border-line-control bg-card text-ink text-sm font-semibold hover:bg-studio transition-colors"
          >
            Quick view
          </button>
          <Link
            to={`/product/${activeProduct.id}`}
            aria-label={`Open full details for ${activeProduct.name}`}
            className="w-12 h-12 rounded-full border border-line-control bg-card text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors flex items-center justify-center"
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>

      {/* Subtle screen-reader announcement */}
      <AnimatePresence mode="wait">
        <span key={activeProduct.id} className="sr-only" aria-live="polite">
          Showing {activeProduct.name} in {activeVariant.name}, {formatINR(activeProduct.price)}
        </span>
      </AnimatePresence>
    </section>
  );
}
