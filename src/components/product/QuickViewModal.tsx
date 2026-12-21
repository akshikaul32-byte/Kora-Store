import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Heart, ShoppingBag, ArrowUpRight, Check } from "lucide-react";
import { toast } from "sonner";
import { useOverlay } from "@/context/OverlayContext";
import { useStore } from "@/context/StoreContext";
import { getProductById } from "@/services/productService";
import { formatINR, getDiscountPercent, cn } from "@/lib/utils";
import type { ProductSize } from "@/types/product";

export function QuickViewModal() {
  const { quickViewProductId, closeQuickView, openCartDrawer } = useOverlay();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const product = quickViewProductId ? getProductById(quickViewProductId) : undefined;

  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [viewMode, setViewMode] = useState<"front" | "detail">("front");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setVariantIdx(0);
    setSelectedSize(product?.sizes[1] ?? product?.sizes[0] ?? null);
    setViewMode("front");
    setAdded(false);
  }, [quickViewProductId, product?.id]);

  if (!product) return null;

  const variant = product.variants[variantIdx] ?? product.variants[0];
  const wished = isWishlisted(product.id);
  const discountPct = getDiscountPercent(product.price, product.originalPrice);

  const handleAdd = () => {
    if (!selectedSize) {
      toast.error("Select a size to add to bag.");
      return;
    }
    addToCart(product.id, variant.id, selectedSize, 1);
    setAdded(true);
    toast.success(`Added ${product.name} (${selectedSize}) to bag.`);
    openCartDrawer();
  };

  return (
    <Dialog.Root open={Boolean(quickViewProductId)} onOpenChange={(open) => !open && closeQuickView()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed z-50 inset-x-3 bottom-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-auto sm:w-[860px] max-w-[calc(100vw-24px)] max-h-[90vh] overflow-y-auto bg-card border border-line-strong rounded-bento shadow-elevated focus:outline-none">
          <div className="grid grid-cols-1 sm:grid-cols-2">
            {/* Image well */}
            <div className="relative aspect-[3/4] sm:aspect-auto sm:min-h-[520px] bg-studio border-b sm:border-b-0 sm:border-r border-line overflow-hidden">
              {viewMode === "front" ? (
                <img
                  src={variant.image ?? product.image}
                  alt={`${product.name} in ${variant.name}`}
                  className="w-full h-full object-cover"
                />
              ) : (variant.backImage ?? product.backImage) ? (
                <img
                  src={variant.backImage ?? product.backImage}
                  alt={`${product.name} in ${variant.name} back view`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-7 pb-20 flex flex-col justify-between bg-canvas">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span>NO. {product.number} · Spec Sheet</span>
                    <span>{product.sku}</span>
                  </div>
                  <div className="space-y-4">
                    <div className="h-44 rounded-2xl overflow-hidden border border-line bg-studio">
                      <img
                        src={variant.image ?? product.image}
                        alt={`${product.fabric} weave detail`}
                        className="w-full h-full object-cover scale-[2.2]"
                      />
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-3 rounded-xl bg-card border border-line">
                        <dt className="text-[11px] uppercase tracking-wider text-ink-muted">Fabric</dt>
                        <dd className="font-medium text-ink mt-0.5">{product.fabric}</dd>
                      </div>
                      <div className="p-3 rounded-xl bg-card border border-line">
                        <dt className="text-[11px] uppercase tracking-wider text-ink-muted">Weight</dt>
                        <dd className="font-medium text-ink mt-0.5 tabular-nums">{product.gsm}</dd>
                      </div>
                      <div className="p-3 rounded-xl bg-card border border-line col-span-2">
                        <dt className="text-[11px] uppercase tracking-wider text-ink-muted">Fit &amp; Care</dt>
                        <dd className="font-medium text-ink mt-0.5">
                          {product.fit} · {product.care[0]}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <p className="text-xs text-ink-muted">{product.modelInfo}</p>
                </div>
              )}

              {/* Front / Back-Spec toggle (Liquid Glass floating control) */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex p-1 rounded-full liquid-glass-float">
                <button
                  type="button"
                  onClick={() => setViewMode("front")}
                  className={cn(
                    "px-3.5 h-8 rounded-full text-xs font-semibold transition-colors",
                    viewMode === "front" ? "bg-ink text-white" : "text-ink-secondary hover:text-ink",
                  )}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("detail")}
                  className={cn(
                    "px-3.5 h-8 rounded-full text-xs font-semibold transition-colors",
                    viewMode === "detail" ? "bg-ink text-white" : "text-ink-secondary hover:text-ink",
                  )}
                >
                  {product.backImage ? "Back" : "Fabric spec"}
                </button>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 sm:p-8 flex flex-col">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mb-1">
                    NO. {product.number} · {product.category}
                  </p>
                  <Dialog.Title className="font-display text-2xl font-medium text-ink leading-tight">
                    {product.name}
                  </Dialog.Title>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close quick view"
                    className="w-10 h-10 -mr-2 -mt-1 flex items-center justify-center rounded-full border border-line text-ink hover:bg-studio transition-colors shrink-0"
                  >
                    <X size={18} />
                  </button>
                </Dialog.Close>
              </div>

              <div className="flex items-baseline gap-2.5 mb-4">
                <span className="text-xl font-semibold text-ink tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-sm text-ink-muted line-through tabular-nums">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-status-danger-bg text-status-danger text-xs font-semibold">
                      {discountPct}% off
                    </span>
                  </>
                )}
              </div>

              <Dialog.Description className="text-sm text-ink-secondary leading-relaxed mb-5">
                {product.description}
              </Dialog.Description>

              {/* Colorway */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-ink mb-2">
                  Color: <span className="font-normal text-ink-secondary">{variant.name}</span>
                </p>
                <div className="flex items-center gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      aria-label={`Select color ${v.name}`}
                      aria-pressed={idx === variantIdx}
                      className={cn(
                        "h-10 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-2 transition-colors",
                        idx === variantIdx
                          ? "border-ink bg-studio text-ink"
                          : "border-line-control text-ink-secondary hover:text-ink",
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

              {/* Size */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-ink mb-2">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      className={cn(
                        "min-w-[46px] h-11 px-3 rounded-xl border text-sm font-semibold transition-colors",
                        selectedSize === size
                          ? "bg-ink text-white border-ink"
                          : "bg-card text-ink border-line-control hover:bg-studio",
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-auto space-y-3">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex-1 h-12 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
                  >
                    {added ? (
                      <>
                        <Check size={16} /> Added to bag
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={16} /> Add to bag
                      </>
                    )}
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
                        : "border-line-control text-ink hover:bg-studio",
                    )}
                  >
                    <Heart size={18} className={wished ? "fill-white" : ""} />
                  </button>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  onClick={closeQuickView}
                  className="w-full h-11 rounded-full border border-line text-sm font-medium text-ink-secondary hover:text-ink hover:bg-studio transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  View full details <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
