import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useOverlay } from "@/context/OverlayContext";
import { useStore } from "@/context/StoreContext";
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import type { CartItem } from "@/types/store";

export function CartDrawer() {
  const { cartDrawerOpen, closeCartDrawer } = useOverlay();
  const {
    hydratedCart,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    restoreCartItem,
  } = useStore();

  const [lastRemoved, setLastRemoved] = useState<{ item: CartItem; name: string } | null>(null);

  useEffect(() => {
    if (!lastRemoved) return;
    const t = window.setTimeout(() => setLastRemoved(null), 6000);
    return () => window.clearTimeout(t);
  }, [lastRemoved]);

  useEffect(() => {
    if (!cartDrawerOpen) setLastRemoved(null);
  }, [cartDrawerOpen]);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleRemove = (productId: string, variantId: string, size: (typeof hydratedCart)[number]["size"], name: string) => {
    const removed = removeFromCart(productId, variantId, size);
    if (removed) {
      setLastRemoved({ item: removed, name });
      toast(`Removed ${name}`, {
        action: {
          label: "Undo",
          onClick: () => {
            restoreCartItem(removed);
            setLastRemoved(null);
          },
        },
        duration: 5000,
      });
    }
  };

  return (
    <Dialog.Root open={cartDrawerOpen} onOpenChange={(open) => !open && closeCartDrawer()}>
      <AnimatePresence>
        {cartDrawerOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 bg-ink/35"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[420px] bg-card border-l border-line-strong shadow-elevated flex flex-col focus:outline-none"
              >
                {/* Header */}
                <div className="h-16 px-6 flex items-center justify-between border-b border-line shrink-0">
                  <Dialog.Title className="font-display text-lg font-medium text-ink">
                    Bag <span className="text-ink-muted tabular-nums">({totalItems})</span>
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close bag"
                      className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-ink hover:bg-studio transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Free shipping progress */}
                <div className="px-6 py-3.5 bg-canvas border-b border-line" aria-live="polite">
                  <p className="text-xs text-ink-secondary mb-2">
                    {remaining === 0 ? (
                      <span className="font-semibold text-status-success">
                        Free express shipping unlocked across India.
                      </span>
                    ) : (
                      <>
                        Add{" "}
                        <span className="font-semibold text-ink tabular-nums">
                          {formatINR(remaining)}
                        </span>{" "}
                        more for free shipping.
                      </>
                    )}
                  </p>
                  <div className="h-1.5 rounded-full bg-studio overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-aa transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Inline Undo bar inside drawer (100% clickable regardless of modal lock) */}
                {lastRemoved && (
                  <div
                    role="status"
                    className="mx-6 mt-4 px-3.5 py-2.5 rounded-xl bg-ink text-white text-xs flex items-center justify-between gap-3"
                  >
                    <span className="truncate">Removed {lastRemoved.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        restoreCartItem(lastRemoved.item);
                        setLastRemoved(null);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-ink font-semibold hover:bg-accent-soft transition-colors shrink-0"
                    >
                      <RotateCcw size={12} /> Undo
                    </button>
                  </div>
                )}

                {/* Items */}
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {hydratedCart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                      <div className="w-12 h-12 rounded-2xl bg-studio border border-line flex items-center justify-center mb-4 text-ink">
                        <ShoppingBag size={20} />
                      </div>
                      <h3 className="font-display text-xl font-medium text-ink mb-1.5">
                        Your bag is empty
                      </h3>
                      <p className="text-sm text-ink-secondary max-w-xs mb-6">
                        Explore raw linen overshirts, tailored trousers, and heavyweight essentials.
                      </p>
                      <Link
                        to="/shop"
                        onClick={closeCartDrawer}
                        className="h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center justify-center"
                      >
                        Browse collection
                      </Link>
                    </div>
                  ) : (
                    <ul className="space-y-4">
                      {hydratedCart.map((item) => (
                        <li
                          key={`${item.product.id}-${item.variantId}-${item.size}`}
                          className="flex gap-4 pb-4 border-b border-line last:border-b-0"
                        >
                          <Link
                            to={`/product/${item.product.id}`}
                            onClick={closeCartDrawer}
                            className="w-20 h-[106px] rounded-xl bg-studio border border-line overflow-hidden shrink-0"
                          >
                            <img
                              src={item.image}
                              alt={`${item.product.name} in ${item.variantName}`}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <div className="flex-1 min-w-0 flex flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.product.id}`}
                                onClick={closeCartDrawer}
                                className="font-display text-sm font-medium text-ink hover:text-accent-aa line-clamp-1"
                              >
                                {item.product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemove(item.product.id, item.variantId, item.size, item.product.name)
                                }
                                aria-label={`Remove ${item.product.name} from bag`}
                                className="w-7 h-7 -mr-1 -mt-1 flex items-center justify-center rounded-full text-ink-muted hover:text-status-danger hover:bg-status-danger-bg transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5 inline-flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-ink/25 inline-block"
                                style={{ backgroundColor: item.colorHex }}
                              />
                              {item.variantName} · Size {item.size}
                            </p>
                            <div className="mt-auto pt-3 flex items-center justify-between">
                              <div className="inline-flex items-center border border-line-control rounded-full h-9">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, item.variantId, item.size, item.quantity - 1)
                                  }
                                  aria-label={`Decrease quantity of ${item.product.name}`}
                                  className="w-9 h-9 flex items-center justify-center text-ink hover:bg-studio rounded-l-full"
                                >
                                  <Minus size={13} />
                                </button>
                                <span className="w-6 text-center text-xs font-semibold tabular-nums text-ink">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, item.variantId, item.size, item.quantity + 1)
                                  }
                                  aria-label={`Increase quantity of ${item.product.name}`}
                                  className="w-9 h-9 flex items-center justify-center text-ink hover:bg-studio rounded-r-full"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>
                              <span className="text-sm font-semibold text-ink tabular-nums">
                                {formatINR(item.lineTotal)}
                              </span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer */}
                {hydratedCart.length > 0 && (
                  <div className="p-6 border-t border-line bg-canvas space-y-3 shrink-0">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink-secondary">Subtotal</span>
                      <span className="text-base font-semibold text-ink tabular-nums">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      Delivery charges and PIN timing calculated at checkout.
                    </p>
                    <Link
                      to="/checkout"
                      onClick={closeCartDrawer}
                      className="w-full h-12 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
                    >
                      Proceed to checkout <ArrowRight size={16} />
                    </Link>
                    <Link
                      to="/cart"
                      onClick={closeCartDrawer}
                      className="w-full h-10 rounded-full border border-line-control text-ink text-sm font-medium hover:bg-studio transition-colors inline-flex items-center justify-center"
                    >
                      View full bag
                    </Link>
                  </div>
                )}
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
