import { useState } from "react";
import { Package, MapPin, Search, CheckCircle2 } from "lucide-react";
import { useOrders } from "@/context/OrderContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR, formatOrderDate, cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/store";

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-status-warning-bg text-status-warning border-status-warning/25",
  Packed: "bg-accent-soft text-accent-aa border-accent/25",
  Shipped: "bg-accent-soft text-accent-aa border-accent/25",
  Delivered: "bg-status-success-bg text-status-success border-status-success/25",
  Cancelled: "bg-status-danger-bg text-status-danger border-status-danger/25",
};

const STEPS: OrderStatus[] = ["Pending", "Packed", "Shipped", "Delivered"];

export function MyOrdersPage() {
  const { orders, findOrderByCode } = useOrders();
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [filterCode, setFilterCode] = useState<string | null>(null);

  const visibleOrders = filterCode
    ? orders.filter((o) => o.orderCode.toUpperCase() === filterCode.toUpperCase())
    : orders;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setFilterCode(null);
      setLookupError("");
      return;
    }
    const found = findOrderByCode(cleaned);
    if (!found) {
      setLookupError(`No order found for “${cleaned}”. Try KORA-2026-1001.`);
      setFilterCode(null);
      return;
    }
    setLookupError("");
    setFilterCode(found.orderCode);
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
            Order history
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">
            My orders ({orders.length})
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Live status synced automatically with Store Admin on this device.
          </p>
        </div>

        <form onSubmit={handleLookup} className="w-full md:w-80">
          <label htmlFor="order-lookup" className="sr-only">
            Track by order code
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                id="order-lookup"
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Order code (e.g. KORA-2026-1001)"
                className="w-full h-10 pl-9 pr-3 rounded-full bg-card border border-line-control text-xs text-ink placeholder:text-ink-muted"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-full bg-ink text-white text-xs font-semibold hover:bg-ink/90 shrink-0"
            >
              Find
            </button>
          </div>
          {lookupError && <p role="alert" className="text-xs text-status-danger mt-1.5 pl-2">{lookupError}</p>}
          {filterCode && (
            <button
              type="button"
              onClick={() => {
                setFilterCode(null);
                setLookupInput("");
              }}
              className="text-xs font-semibold text-accent-aa hover:underline mt-1.5 pl-2"
            >
              Show all orders
            </button>
          )}
        </form>
      </div>

      {visibleOrders.length === 0 ? (
        <EmptyState
          icon={<Package size={20} />}
          title="No orders yet"
          description="Place a preview order at checkout to track dispatch progress right here."
          actionLabel="Explore collection"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const currentStepIdx = STEPS.indexOf(order.status);
            return (
              <article
                key={order.id}
                className="bg-card border border-line rounded-bento p-5 sm:p-6 shadow-soft space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-lg font-semibold text-ink tabular-nums">
                        {order.orderCode}
                      </span>
                      <span
                        className={cn(
                          "text-xs font-semibold px-2.5 py-0.5 rounded-full border",
                          STATUS_BADGE[order.status],
                        )}
                      >
                        {order.status}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-studio text-ink-muted">
                        Preview order
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      Placed {formatOrderDate(order.createdAt)} · {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-display text-xl font-semibold text-ink tabular-nums">
                      {formatINR(order.total)}
                    </p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {order.deliveryEstimate.zoneLabel} · {order.deliveryEstimate.expectedDateText}
                    </p>
                  </div>
                </div>

                {/* Progress Timeline */}
                {order.status !== "Cancelled" && (
                  <div className="grid grid-cols-4 gap-2">
                    {STEPS.map((step, idx) => {
                      const done = idx <= currentStepIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={cn(
                              "h-1.5 rounded-full transition-colors",
                              done ? "bg-accent-aa" : "bg-studio",
                            )}
                          />
                          <p
                            className={cn(
                              "text-[11px] font-semibold inline-flex items-center gap-1",
                              done ? "text-ink" : "text-ink-muted",
                            )}
                          >
                            {done && idx === currentStepIdx && (
                              <CheckCircle2 size={11} className="text-accent-aa" />
                            )}
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2">
                      Delivery address
                    </p>
                    <p className="text-sm font-semibold text-ink">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="text-sm text-ink-secondary flex items-start gap-1.5 mt-1">
                      <MapPin size={14} className="text-ink-muted mt-0.5 shrink-0" />
                      <span>
                        {order.shippingAddress.line1}, {order.shippingAddress.city},{" "}
                        {order.shippingAddress.state} —{" "}
                        <span className="font-semibold text-ink tabular-nums">
                          {order.shippingAddress.pinCode}
                        </span>
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2">
                      Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
                    </p>
                    <ul className="space-y-2.5">
                      {order.items.map((item, idx) => (
                        <li key={`${item.productId}-${item.size}-${idx}`} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-11 h-14 rounded-lg object-cover bg-studio border border-line shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                            <p className="text-xs text-ink-muted">
                              {item.variantName} · Size {item.size} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-ink tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
