import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Eye } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types/product";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/context/OverlayContext";
import { formatINR, getDiscountPercent, cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  badgeNote?: string;
}

export function ProductCard({ product, badgeNote }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useStore();
  const { openQuickView } = useOverlay();
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const wished = isWishlisted(product.id);
  const variant = product.variants[activeVariantIdx] ?? product.variants[0];
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const frontSrc = variant?.image ?? product.image;
  const backSrc = variant?.backImage ?? product.backImage;
  const showBackOnHover = hovered && Boolean(backSrc);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    toast(added ? `Saved ${product.name}` : `Removed ${product.name} from saved`);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product.id);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] rounded-card bg-studio border border-line overflow-hidden mb-3">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={showBackOnHover ? backSrc : frontSrc}
            alt={`${product.name} in ${variant?.name ?? "default"}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            onError={(e) => {
              e.currentTarget.style.opacity = "0.2";
            }}
          />
        </Link>

        {/* Single quiet top-left pill */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 pointer-events-none">
          {discountPct > 0 ? (
            <span className="px-2.5 py-1 rounded-full bg-status-danger text-white text-[11px] font-semibold tabular-nums">
              −{discountPct}%
            </span>
          ) : product.newArrival ? (
            <span className="px-2.5 py-1 rounded-full bg-card/95 border border-line text-ink text-[11px] font-semibold">
              New
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-card/90 border border-line text-ink-secondary text-[11px] font-medium tabular-nums">
              NO. {product.number}
            </span>
          )}
        </div>

        {/* Wishlist heart — 44x44 hit target */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
          className="absolute top-1.5 right-1.5 w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline-offset-[-2px]"
        >
          <span
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center border transition-colors",
              wished
                ? "bg-ink border-ink text-white clay-orb-dark"
                : "liquid-glass-float text-ink hover:bg-card",
            )}
          >
            <Heart size={15} className={wished ? "fill-white" : ""} />
          </span>
        </button>

        {/* Hover Quick View pill (desktop) */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickView}
            className="w-full h-10 rounded-full liquid-glass-float text-ink text-xs font-semibold hover:bg-ink hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Eye size={14} aria-hidden="true" />
            Quick view
          </button>
        </div>
      </div>

      {/* Color swatches + mobile quick view row */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1" role="group" aria-label={`Colors for ${product.name}`}>
          {product.variants.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVariantIdx(idx)}
              aria-label={`${v.name} color`}
              aria-pressed={idx === activeVariantIdx}
              className="w-6 h-6 rounded-full flex items-center justify-center"
            >
              <span
                className={cn(
                  "w-3.5 h-3.5 rounded-full border",
                  idx === activeVariantIdx
                    ? "ring-1 ring-offset-2 ring-ink ring-offset-canvas border-ink/40"
                    : "border-ink/25",
                )}
                style={{ backgroundColor: v.hex }}
              />
            </button>
          ))}
        </div>
        <span className="text-[11px] font-medium text-ink-muted tabular-nums">
          {product.gsm}
        </span>
      </div>

      {/* Title & price */}
      <Link to={`/product/${product.id}`} className="group/title">
        <h3 className="font-display text-[15px] font-medium text-ink leading-snug group-hover/title:text-accent-aa transition-colors line-clamp-1">
          {product.name}
        </h3>
      </Link>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-sm font-semibold text-ink tabular-nums">
          {formatINR(product.price)}
        </span>
        {product.originalPrice && (
          <span className="text-xs text-ink-muted line-through tabular-nums">
            {formatINR(product.originalPrice)}
          </span>
        )}
      </div>

      {badgeNote && (
        <p className="mt-1.5 text-xs text-accent-aa font-medium">{badgeNote}</p>
      )}
    </article>
  );
}
