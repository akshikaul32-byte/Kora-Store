import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/context/OverlayContext";
import { getProductById } from "@/services/productService";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";

export function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const { openCartDrawer } = useOverlay();

  const items = wishlist.flatMap((id) => {
    const p = getProductById(id);
    return p ? [p] : [];
  });

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          asPageHeading
          icon={<Heart size={20} />}
          title="Your saved list is empty"
          description="Tap the heart icon on any garment to keep pieces here while you decide."
          actionLabel="Explore collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 space-y-6">
      <div className="flex items-end justify-between border-b border-line pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
            Saved on this device
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">
            Saved pieces ({items.length})
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((product) => {
          const defaultVariant = product.variants[0];
          const defaultSize = product.sizes.includes("M") ? "M" : product.sizes[0];
          return (
            <article
              key={product.id}
              className="bg-card border border-line rounded-card overflow-hidden flex flex-col shadow-soft"
            >
              <Link to={`/product/${product.id}`} className="aspect-[3/4] bg-studio overflow-hidden block">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  NO. {product.number} · {product.gsm}
                </p>
                <Link to={`/product/${product.id}`} className="font-display text-base font-medium text-ink mt-1 hover:text-accent-aa">
                  {product.name}
                </Link>
                <p className="text-sm font-semibold text-ink tabular-nums mt-1 mb-4">
                  {formatINR(product.price)}
                </p>
                <div className="mt-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product.id, defaultVariant.id, defaultSize, 1);
                      toggleWishlist(product.id);
                      toast.success(`Moved ${product.name} (${defaultSize}) to bag.`);
                      openCartDrawer();
                    }}
                    className="flex-1 h-10 rounded-full bg-ink text-white text-xs font-semibold hover:bg-accent-aa transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag size={13} /> Move to bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleWishlist(product.id);
                      toast(`Removed ${product.name} from saved`);
                    }}
                    aria-label={`Remove ${product.name} from saved`}
                    className="w-10 h-10 rounded-full border border-line-control text-ink-secondary hover:text-status-danger hover:border-status-danger flex items-center justify-center"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
