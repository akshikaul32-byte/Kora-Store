import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { PinEstimator } from "@/components/checkout/PinEstimator";
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";

export function CartPage() {
  const {
    hydratedCart,
    subtotal,
    deliveryEstimate,
    updateQuantity,
    removeFromCart,
    restoreCartItem,
  } = useStore();

  if (hydratedCart.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          asPageHeading
          icon={<ShoppingBag size={20} />}
          title="Your bag is empty"
          description="Explore our 12-piece collection of unbleached linen, tailored twill, and heavyweight streetwear."
          actionLabel="Explore collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  const shippingFee = deliveryEstimate
    ? deliveryEstimate.shippingFee
    : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 99;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
          Shopping bag
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">
          Your bag ({hydratedCart.reduce((s, i) => s + i.quantity, 0)})
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Line items */}
        <div className="lg:col-span-8 space-y-3">
          {hydratedCart.map((item) => (
            <div
              key={`${item.product.id}-${item.variantId}-${item.size}`}
              className="bg-card border border-line rounded-card p-4 sm:p-5 flex gap-4 sm:gap-5 shadow-soft"
            >
              <Link
                to={`/product/${item.product.id}`}
                className="w-24 sm:w-28 aspect-[3/4] rounded-xl bg-studio border border-line overflow-hidden shrink-0"
              >
                <img
                  src={item.image}
                  alt={`${item.product.name} in ${item.variantName}`}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      NO. {item.product.number} · {item.product.gsm}
                    </p>
                    <Link
                      to={`/product/${item.product.id}`}
                      className="font-display text-lg font-medium text-ink hover:text-accent-aa"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-ink-secondary mt-1">
                      Color: {item.variantName} · Size: {item.size}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const removed = removeFromCart(item.product.id, item.variantId, item.size);
                      if (removed) {
                        toast(`Removed ${item.product.name}`, {
                          action: { label: "Undo", onClick: () => restoreCartItem(removed) },
                          duration: 5000,
                        });
                      }
                    }}
                    aria-label={`Remove ${item.product.name} from bag`}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-status-danger hover:bg-status-danger-bg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between">
                  <div className="inline-flex items-center border border-line-control rounded-full h-10 bg-canvas">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product.id, item.variantId, item.size, item.quantity - 1)
                      }
                      aria-label={`Decrease quantity of ${item.product.name}`}
                      className="w-10 h-10 flex items-center justify-center text-ink hover:bg-studio rounded-l-full"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product.id, item.variantId, item.size, item.quantity + 1)
                      }
                      aria-label={`Increase quantity of ${item.product.name}`}
                      className="w-10 h-10 flex items-center justify-center text-ink hover:bg-studio rounded-r-full"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <span className="font-display text-lg font-semibold text-ink tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-card border border-line rounded-bento p-6 space-y-5 shadow-soft">
          <h2 className="font-display text-xl font-medium text-ink">Order summary</h2>
          <PinEstimator compact />
          <div className="space-y-2.5 text-sm border-t border-line pt-4">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Subtotal</span>
              <span className="font-medium text-ink tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Shipping</span>
              <span className="font-medium text-ink tabular-nums">
                {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-line flex justify-between items-baseline">
              <span className="font-semibold text-ink">Total (incl. GST)</span>
              <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                {formatINR(subtotal + shippingFee)}
              </span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="w-full h-12 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
          >
            Proceed to checkout <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
