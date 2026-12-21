import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as Slider from "@radix-ui/react-slider";
import { SlidersHorizontal, Sparkles, Search, X } from "lucide-react";
import { getAllProducts, getPriceBounds, queryProducts } from "@/services/productService";
import { ProductCard } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { KoraSelect } from "@/components/ui/KoraSelect";
import { useOverlay } from "@/context/OverlayContext";
import { formatINR, cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/product";

const CATEGORY_TABS: Array<{ value: ProductCategory | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "streetwear", label: "Streetwear" },
];

export function ShopPage() {
  const { openConcierge } = useOverlay();
  const [searchParams, setSearchParams] = useSearchParams();
  const bounds = useMemo(() => getPriceBounds(), []);
  const allProducts = useMemo(() => getAllProducts(), []);

  const catParam = (searchParams.get("cat") || "all") as ProductCategory | "all";
  const saleOnly = searchParams.get("sale") === "true";
  const newOnly = searchParams.get("filter") === "new";
  const searchQuery = searchParams.get("q") || "";
  const sortParam = (searchParams.get("sort") || "featured") as
    | "featured"
    | "price-asc"
    | "price-desc"
    | "newest";

  const [priceRange, setPriceRange] = useState<[number, number]>([bounds.min, bounds.max]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || value === "featured") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => {
    setSearchParams({}, { replace: true });
    setPriceRange([bounds.min, bounds.max]);
  };

  const filtered = useMemo(
    () =>
      queryProducts({
        category: catParam,
        onSale: saleOnly,
        newArrival: newOnly,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        search: searchQuery,
        sort: sortParam,
      }),
    [catParam, saleOnly, newOnly, priceRange, searchQuery, sortParam],
  );

  const categoryCounts = useMemo(
    () => ({
      all: allProducts.length,
      men: allProducts.filter((p) => p.category === "men").length,
      women: allProducts.filter((p) => p.category === "women").length,
      streetwear: allProducts.filter((p) => p.category === "streetwear").length,
    }),
    [allProducts],
  );

  const hasActiveFilters =
    catParam !== "all" ||
    saleOnly ||
    newOnly ||
    Boolean(searchQuery) ||
    priceRange[0] > bounds.min ||
    priceRange[1] < bounds.max;

  const headingTitle = saleOnly
    ? "Seasonal markdowns"
    : newOnly
      ? "New arrivals"
      : catParam === "men"
        ? "Men"
        : catParam === "women"
          ? "Women"
          : catParam === "streetwear"
            ? "Streetwear"
            : "All pieces";

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-12 space-y-6">
      {/* Header banner */}
      <div className="bg-card border border-line rounded-bento p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shadow-soft">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1.5">
            Collection · INR
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">
            {headingTitle}
          </h1>
          <p className="text-sm text-ink-secondary mt-1.5 tabular-nums" aria-live="polite">
            Showing {filtered.length} of {allProducts.length} pieces
          </p>
        </div>

        <button
          type="button"
          onClick={() => openConcierge("stylist")}
          className="h-11 px-5 rounded-full bg-accent-soft border border-accent/25 text-accent-aa text-sm font-semibold hover:bg-accent-aa hover:text-white transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Sparkles size={15} /> Need help choosing? Open AI Stylist
        </button>
      </div>

      {/* Category pills + Sort + Filter toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORY_TABS.map((tab) => {
            const active = catParam === tab.value && !saleOnly && !newOnly;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  if (tab.value === "all") next.delete("cat");
                  else next.set("cat", tab.value);
                  next.delete("sale");
                  next.delete("filter");
                  setSearchParams(next, { replace: true });
                }}
                aria-pressed={active}
                className={cn(
                  "h-10 px-4 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors shrink-0 tabular-nums",
                  active
                    ? "bg-ink text-white border-ink"
                    : "bg-card text-ink border-line-control hover:bg-studio",
                )}
              >
                {tab.label} ({categoryCounts[tab.value]})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setParam("sale", saleOnly ? null : "true")}
            aria-pressed={saleOnly}
            className={cn(
              "h-10 px-4 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors shrink-0",
              saleOnly
                ? "bg-status-danger text-white border-status-danger"
                : "bg-card text-status-danger border-line-control hover:bg-status-danger-bg",
            )}
          >
            On sale (−18%)
          </button>
          <button
            type="button"
            onClick={() => setParam("filter", newOnly ? null : "new")}
            aria-pressed={newOnly}
            className={cn(
              "h-10 px-4 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors shrink-0",
              newOnly
                ? "bg-accent-aa text-white border-accent-aa"
                : "bg-card text-ink border-line-control hover:bg-studio",
            )}
          >
            New drop
          </button>
        </div>

        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="h-10 px-4 rounded-full border border-line-control bg-card text-ink text-xs font-semibold hover:bg-studio transition-colors inline-flex items-center gap-2"
          >
            <SlidersHorizontal size={14} /> Price range
          </button>

          {/* Accessible Radix Select — guaranteed single chevron & crisp vertical centering */}
          <KoraSelect
            id="shop-sort"
            ariaLabel="Sort products"
            value={sortParam}
            onValueChange={(val) => setParam("sort", val)}
            options={[
              { value: "featured", label: "Sort: Featured" },
              { value: "newest", label: "Sort: Newest" },
              { value: "price-asc", label: "Price: Low to high" },
              { value: "price-desc", label: "Price: High to low" },
            ]}
            className="h-10 pl-4 pr-3.5 rounded-full border border-line-control bg-card text-ink text-xs font-semibold hover:bg-studio transition-colors min-w-[162px]"
          />
        </div>
      </div>

      {/* Active search chip */}
      {searchQuery && (
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-studio border border-line-strong text-ink">
            <Search size={13} /> “{searchQuery}”
            <button
              type="button"
              onClick={() => setParam("q", null)}
              aria-label="Clear search query"
              className="hover:text-status-danger"
            >
              <X size={14} />
            </button>
          </span>
        </div>
      )}

      {/* Dual-thumb Price Slider panel */}
      {filtersOpen && (
        <div className="bg-card border border-line rounded-2xl p-6 max-w-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Price range (INR)</h2>
            <span className="text-sm font-semibold text-ink tabular-nums">
              {formatINR(priceRange[0])} – {formatINR(priceRange[1])}
            </span>
          </div>
          <Slider.Root
            value={priceRange}
            min={bounds.min}
            max={bounds.max}
            step={100}
            onValueChange={(val) => setPriceRange([val[0], val[1]])}
            className="relative flex items-center select-none touch-none w-full h-6"
          >
            <Slider.Track className="bg-studio relative grow rounded-full h-1.5">
              <Slider.Range className="absolute bg-ink rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb
              aria-label="Minimum price"
              className="block w-5 h-5 bg-card border-2 border-ink rounded-full shadow-soft hover:scale-110 transition-transform focus-visible:outline-accent-aa"
            />
            <Slider.Thumb
              aria-label="Maximum price"
              className="block w-5 h-5 bg-card border-2 border-ink rounded-full shadow-soft hover:scale-110 transition-transform focus-visible:outline-accent-aa"
            />
          </Slider.Root>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Under ₹3,000", range: [bounds.min, 2999] as [number, number] },
              { label: "₹3,000–₹4,299", range: [3000, 4299] as [number, number] },
              { label: "₹4,300+", range: [4300, bounds.max] as [number, number] },
            ].map((band) => (
              <button
                key={band.label}
                type="button"
                onClick={() => setPriceRange(band.range)}
                className="h-8 px-3 rounded-full bg-canvas border border-line-control text-xs font-medium text-ink hover:bg-studio"
              >
                {band.label}
              </button>
            ))}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="h-8 px-3 rounded-full text-xs font-semibold text-accent-aa hover:underline ml-auto"
              >
                Reset all
              </button>
            )}
          </div>
        </div>
      )}

      {/* Product Grid or Unified EmptyState */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title="No pieces matched those filters"
          description="Try widening your price range, switching category tabs, or clearing your search query."
          actionLabel="Reset filters"
          onAction={resetAll}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
