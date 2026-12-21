import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as Accordion from "@radix-ui/react-accordion";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ZoomIn,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Ruler,
  ChevronDown,
  X,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { getProductById, getRelatedProducts } from "@/services/productService";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/context/OverlayContext";
import { PinEstimator } from "@/components/checkout/PinEstimator";
import { ProductCard } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR, getDiscountPercent, cn } from "@/lib/utils";
import type { ProductSize } from "@/types/product";

function ProductDetailInner({ productId }: { productId: string }) {
  const product = getProductById(productId);
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const { openCartDrawer, openConcierge } = useOverlay();

  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(
    product?.sizes.includes("M") ? "M" : product?.sizes[0] ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<"front" | "detail">("front");
  const [zoomed, setZoomed] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  if (!product) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          asPageHeading
          icon={<Search size={20} />}
          title="Piece not found"
          description="This garment may have been moved or the link may be incorrect."
          actionLabel="Browse all 12 pieces"
          actionTo="/shop"
          secondaryLabel="Return home"
          secondaryTo="/"
        />
      </div>
    );
  }

  const variant = product.variants[variantIdx] ?? product.variants[0];
  const wished = isWishlisted(product.id);
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const related = getRelatedProducts(product, 4);

  const handleAdd = () => {
    if (!selectedSize) {
      toast.error("Select a size before adding to bag.");
      return;
    }
    addToCart(product.id, variant.id, selectedSize, quantity);
    toast.success(`Added ${product.name} (${selectedSize}) to bag.`);
    openCartDrawer();
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-16">
      <div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink mb-6 transition-colors"
        >
          <ArrowLeft size={15} /> Back to shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 space-y-3">
            <div
              onClick={() => viewMode === "front" && setZoomed((z) => !z)}
              className={cn(
                "relative aspect-[3/4] max-h-[760px] w-full rounded-bento bg-studio border border-line overflow-hidden shadow-soft",
                viewMode === "front" ? "cursor-zoom-in" : "",
              )}
            >
              {viewMode === "front" ? (
                <img
                  src={variant.image ?? product.image}
                  alt={`${product.name} in ${variant.name}`}
                  className={cn(
                    "w-full h-full object-cover transition-transform duration-300",
                    zoomed ? "scale-150 cursor-zoom-out" : "scale-100",
                  )}
                />
              ) : (variant.backImage ?? product.backImage) ? (
                <img
                  src={variant.backImage ?? product.backImage}
                  alt={`${product.name} in ${variant.name} back view`}
                  className={cn(
                    "w-full h-full object-cover transition-transform duration-300",
                    zoomed ? "scale-150 cursor-zoom-out" : "scale-100",
                  )}
                />
              ) : (
                <div className="w-full h-full p-8 sm:p-12 flex flex-col justify-between bg-canvas">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span>NO. {product.number} · Fabric &amp; Fit Blueprint</span>
                    <span>{product.sku}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                    <div className="aspect-square rounded-2xl overflow-hidden border border-line bg-studio">
                      <img
                        src={variant.image ?? product.image}
                        alt={`${product.fabric} weave closeup`}
                        className="w-full h-full object-cover scale-[2.4]"
                      />
                    </div>
                    <dl className="space-y-3 text-sm">
                      <div className="p-4 rounded-xl bg-card border border-line">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                          Composition
                        </dt>
                        <dd className="font-display text-base font-medium text-ink mt-1">
                          {product.fabric}
                        </dd>
                      </div>
                      <div className="p-4 rounded-xl bg-card border border-line">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                          Weight
                        </dt>
                        <dd className="font-display text-base font-medium text-ink mt-1 tabular-nums">
                          {product.gsm}
                        </dd>
                      </div>
                      <div className="p-4 rounded-xl bg-card border border-line">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                          Silhouette
                        </dt>
                        <dd className="font-display text-base font-medium text-ink mt-1">
                          {product.fit} · {product.modelInfo}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <p className="text-xs text-ink-muted">{product.care.join(" · ")}</p>
                </div>
              )}

              {(viewMode === "front" || Boolean(product.backImage)) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomed((z) => !z);
                  }}
                  aria-label={zoomed ? "Zoom out" : "Zoom in"}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full liquid-glass-float text-ink flex items-center justify-center hover:bg-card"
                >
                  <ZoomIn size={16} />
                </button>
              )}
            </div>

            {/* Thumbnail / View Switcher */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setViewMode("front");
                  setZoomed(false);
                }}
                aria-pressed={viewMode === "front"}
                className={cn(
                  "h-24 w-20 rounded-xl overflow-hidden border-2 bg-studio transition-colors",
                  viewMode === "front" ? "border-ink" : "border-line hover:border-line-strong",
                )}
              >
                <img
                  src={variant.image ?? product.image}
                  alt="Front view thumbnail"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("detail");
                  setZoomed(false);
                }}
                aria-pressed={viewMode === "detail"}
                className={cn(
                  "h-24 w-20 rounded-xl overflow-hidden border-2 bg-canvas flex items-center justify-center text-xs font-semibold text-ink transition-colors",
                  viewMode === "detail" ? "border-ink" : "border-line hover:border-line-strong",
                )}
              >
                {(variant.backImage ?? product.backImage) ? (
                  <img
                    src={variant.backImage ?? product.backImage}
                    alt="Back view thumbnail"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-center px-1 leading-tight">
                    Fabric
                    <br />
                    Spec
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Right: Purchase panel (sticky on desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-card border border-line rounded-bento p-6 sm:p-8 shadow-soft space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-2">
                <span>
                  NO. {product.number} · {product.category}
                </span>
                <span className="tabular-nums">{product.sku}</span>
              </div>
              <h1 className="font-display text-3xl font-medium text-ink tracking-tight leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-ink-secondary mt-1.5">{product.subtitle}</p>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2.5 pb-5 border-b border-line">
              <span className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-base text-ink-muted line-through tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-status-danger-bg text-status-danger text-xs font-semibold">
                    −{discountPct}%
                  </span>
                </>
              )}
              <span className="text-xs text-ink-muted ml-auto">Incl. of all taxes</span>
            </div>

            {/* Hang-tag color selector */}
            <div>
              <p className="text-xs font-semibold text-ink mb-2.5">
                Color: <span className="font-normal text-ink-secondary">{variant.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVariantIdx(idx);
                      setViewMode("front");
                    }}
                    aria-pressed={idx === variantIdx}
                    className={cn(
                      "h-11 px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-2 transition-colors",
                      idx === variantIdx
                        ? "border-accent bg-accent-soft text-accent-aa"
                        : "border-line-control bg-canvas text-ink hover:bg-studio",
                    )}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-ink/25"
                      style={{ backgroundColor: v.hex }}
                    />
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selector + Size guide modal */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-semibold text-ink">Select size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-xs font-semibold text-accent-aa hover:underline inline-flex items-center gap-1"
                >
                  <Ruler size={13} /> Size guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={cn(
                      "min-w-[52px] h-11 px-3.5 rounded-xl border text-sm font-semibold transition-colors",
                      selectedSize === size
                        ? "bg-ink text-white border-ink"
                        : "bg-canvas text-ink border-line-control hover:bg-studio",
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-muted mt-2">
                {product.fit} · {product.modelInfo}
              </p>
            </div>

            {/* Quantity + Primary Actions */}
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-line-control rounded-full h-12 bg-canvas">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-12 flex items-center justify-center text-ink hover:bg-studio rounded-l-full"
                >
                  <Minus size={15} />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-12 flex items-center justify-center text-ink hover:bg-studio rounded-r-full"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-12 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag size={16} /> Add to bag
              </button>

              <button
                type="button"
                onClick={() => {
                  const saved = toggleWishlist(product.id);
                  toast(saved ? "Saved to wishlist" : "Removed from wishlist");
                }}
                aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={wished}
                className={cn(
                  "w-12 h-12 rounded-full border flex items-center justify-center transition-colors shrink-0",
                  wished
                    ? "bg-ink border-ink text-white"
                    : "border-line-control bg-canvas text-ink hover:bg-studio",
                )}
              >
                <Heart size={18} className={wished ? "fill-white" : ""} />
              </button>
            </div>

            {/* Single PIN estimator (auto-syncs to Checkout!) */}
            <PinEstimator />

            {/* 3 Service Assurances */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-canvas border border-line text-center">
                <ShieldCheck size={16} className="text-ink mx-auto mb-1" />
                <p className="text-[11px] font-semibold text-ink">Verified GSM</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas border border-line text-center">
                <RotateCcw size={16} className="text-ink mx-auto mb-1" />
                <p className="text-[11px] font-semibold text-ink">14-day return</p>
              </div>
              <button
                type="button"
                onClick={() => openConcierge("support")}
                className="p-3 rounded-xl bg-accent-soft border border-accent/25 text-center hover:bg-accent-aa hover:text-white transition-colors group"
              >
                <MessageCircle size={16} className="text-accent-aa group-hover:text-white mx-auto mb-1" />
                <p className="text-[11px] font-semibold text-accent-aa group-hover:text-white">
                  24h Support
                </p>
              </button>
            </div>

            {/* Accordions */}
            <Accordion.Root type="single" collapsible defaultValue="desc" className="divide-y divide-line border-t border-line">
              <Accordion.Item value="desc">
                <Accordion.Trigger className="w-full py-4 flex items-center justify-between text-sm font-semibold text-ink group">
                  Description &amp; construction
                  <ChevronDown size={16} className="text-ink-muted transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
                <Accordion.Content className="pb-4 text-sm text-ink-secondary leading-relaxed">
                  {product.description}
                </Accordion.Content>
              </Accordion.Item>
              <Accordion.Item value="care">
                <Accordion.Trigger className="w-full py-4 flex items-center justify-between text-sm font-semibold text-ink group">
                  Fabric &amp; care ({product.gsm})
                  <ChevronDown size={16} className="text-ink-muted transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
                <Accordion.Content className="pb-4 text-sm text-ink-secondary space-y-1.5">
                  <p className="font-medium text-ink">{product.fabric}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    {product.care.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion.Root>
          </div>
        </div>
      </div>

      {/* Related products */}
      <section aria-labelledby="related-heading" className="space-y-5">
        <h2 id="related-heading" className="font-display text-2xl font-medium text-ink tracking-tight">
          Pair it with.
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      <Dialog.Root open={sizeGuideOpen} onOpenChange={setSizeGuideOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
          <Dialog.Content className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] max-w-[calc(100vw-24px)] bg-card border border-line-strong rounded-bento p-6 shadow-elevated">
            <div className="flex items-center justify-between mb-4">
              <Dialog.Title className="font-display text-xl font-medium text-ink">
                Size guide (inches)
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close size guide"
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-studio"
                >
                  <X size={18} />
                </button>
              </Dialog.Close>
            </div>
            <p className="text-xs text-ink-secondary mb-4">
              Garment measurements taken flat. Relaxed/boxy silhouettes include extra ease across the chest.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-line-strong text-xs uppercase text-ink-muted">
                    <th className="py-2.5 pr-4">Size</th>
                    <th className="py-2.5 pr-4">Chest</th>
                    <th className="py-2.5 pr-4">Shoulder</th>
                    <th className="py-2.5">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-ink">
                  {[
                    ["XS", "38\"", "18.5\"", "26.5\""],
                    ["S", "40\"", "19.2\"", "27.5\""],
                    ["M", "42\"", "20.0\"", "28.5\""],
                    ["L", "44\"", "20.8\"", "29.5\""],
                    ["XL", "46\"", "21.5\"", "30.5\""],
                  ].map(([sz, ch, sh, len]) => (
                    <tr key={sz}>
                      <td className="py-2.5 pr-4 font-semibold">{sz}</td>
                      <td className="py-2.5 pr-4">{ch}</td>
                      <td className="py-2.5 pr-4">{sh}</td>
                      <td className="py-2.5">{len}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

/** Keyed wrapper resets size, variant, zoom, and gallery cleanly on related-product navigation. */
export function ProductDetailPage() {
  const { id = "" } = useParams();
  return <ProductDetailInner key={id} productId={id} />;
}
