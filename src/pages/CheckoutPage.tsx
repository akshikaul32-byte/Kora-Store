import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShoppingBag,
  Smartphone,
  CreditCard,
  Banknote,
  Info,
  MessageCircle,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { useOrders } from "@/context/OrderContext";
import { useOverlay } from "@/context/OverlayContext";
import { estimateDelivery, isValidIndianPin } from "@/lib/delivery";
import { EmptyState } from "@/components/ui/EmptyState";
import { KoraSelect } from "@/components/ui/KoraSelect";
import { formatINR, cn } from "@/lib/utils";
import type { Order, PaymentMethod } from "@/types/store";

const INDIAN_STATES = [
  "Maharashtra",
  "Karnataka",
  "Delhi",
  "Telangana",
  "Tamil Nadu",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "Kerala",
  "Punjab",
  "Haryana",
  "Madhya Pradesh",
];

export function CheckoutPage() {
  const { hydratedCart, subtotal, pinCode: savedPin, setPinCode: savePin, clearCart } = useStore();
  const { placeOrder } = useOrders();
  const { openConcierge } = useOverlay();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState(savedPin || "");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<Order | null>(null);

  const liveEstimate = isValidIndianPin(pinCode) ? estimateDelivery(pinCode, subtotal) : null;
  const shippingFee = liveEstimate ? liveEstimate.shippingFee : subtotal >= 2999 ? 0 : 99;

  if (confirmed) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-xl mx-auto bg-card border border-line rounded-bento p-8 sm:p-10 text-center shadow-soft space-y-6">
          <div className="w-14 h-14 rounded-full bg-status-success-bg text-status-success flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <p className="inline-flex px-3 py-1 rounded-full bg-accent-soft text-accent-aa text-xs font-semibold mb-3">
              Preview order confirmed
            </p>
            <h1 className="font-display text-3xl font-medium text-ink tracking-tight">
              Thank you, {confirmed.shippingAddress.fullName.split(" ")[0]}.
            </h1>
            <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
              Your order <span className="font-semibold text-ink">{confirmed.orderCode}</span> is saved locally and visible right away in both My Orders and Store Admin. No real payment was charged.
            </p>
          </div>

          <div className="bg-canvas border border-line rounded-2xl p-5 text-left text-sm space-y-2.5">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Order code</span>
              <span className="font-semibold text-ink tabular-nums">{confirmed.orderCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Delivery zone</span>
              <span className="font-medium text-ink">{confirmed.deliveryEstimate.zoneLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Expected window</span>
              <span className="font-medium text-status-success">
                {confirmed.deliveryEstimate.expectedDateText}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Payment method</span>
              <span className="font-medium text-ink uppercase">{confirmed.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-line">
              <span className="font-semibold text-ink">Total (incl. GST)</span>
              <span className="font-display text-lg font-semibold text-ink tabular-nums">
                {formatINR(confirmed.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/my-orders"
              className="h-12 px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors inline-flex items-center justify-center"
            >
              Track in my orders
            </Link>
            <Link
              to="/shop"
              className="h-12 px-6 rounded-full border border-line-control bg-card text-ink text-sm font-semibold hover:bg-studio transition-colors inline-flex items-center justify-center"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (hydratedCart.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          asPageHeading
          icon={<ShoppingBag size={20} />}
          title="Your bag is empty"
          description="Add a garment to your bag before proceeding to guest checkout."
          actionLabel="Explore collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
      next.email = "Enter a valid email address, like name@example.com.";
    if (!/^[6-9]\d{9}$/.test(phone.trim()))
      next.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!line1.trim()) next.line1 = "Enter your street address or building.";
    if (!city.trim()) next.city = "Enter your city.";
    if (!isValidIndianPin(pinCode))
      next.pinCode = "Enter a valid 6-digit Indian PIN code (e.g. 560001).";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const estimate = estimateDelivery(pinCode, subtotal);
    if (!estimate) return;

    savePin(pinCode.trim());
    const order = placeOrder({
      items: hydratedCart.map((i) => ({
        productId: i.product.id,
        sku: i.product.sku,
        name: i.product.name,
        variantName: i.variantName,
        colorHex: i.colorHex,
        size: i.size,
        quantity: i.quantity,
        unitPrice: i.product.price,
        image: i.image,
      })),
      shippingAddress: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        line2: line2.trim() || undefined,
        city: city.trim(),
        state,
        pinCode: pinCode.trim(),
      },
      deliveryEstimate: estimate,
      paymentMethod,
    });
    clearCart();
    setConfirmed(order);
    toast.success(`Preview order ${order.orderCode} confirmed.`);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft size={15} /> Back to bag
        </Link>
        <button
          type="button"
          onClick={() => openConcierge("support")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-aa hover:underline"
        >
          <MessageCircle size={14} /> Need help with your order?
        </button>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
          Guest checkout · No account needed
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">
          Checkout
        </h1>
      </div>

      {/* Honest preview-payment disclosure */}
      <div className="bg-accent-soft border border-accent/25 rounded-2xl p-4 flex items-start gap-3 text-sm text-ink">
        <Info size={18} className="text-accent-aa shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold">Preview checkout</span> — no real payment is processed and no card is charged. Enter any test details or choose Cash on Delivery to create a preview order tracked in My Orders and Store Admin.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Form */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-card border border-line rounded-bento p-6 sm:p-7 space-y-5 shadow-soft">
            <h2 className="font-display text-xl font-medium text-ink">1. Contact &amp; delivery address</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="co-name" className="text-xs font-semibold text-ink block mb-1.5">
                  Full name
                </label>
                <input
                  id="co-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  aria-invalid={Boolean(errors.fullName)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
                {errors.fullName && <p role="alert" className="text-xs text-status-danger mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="co-email" className="text-xs font-semibold text-ink block mb-1.5">
                  Email address
                </label>
                <input
                  id="co-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.in"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
                {errors.email && <p role="alert" className="text-xs text-status-danger mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="co-phone" className="text-xs font-semibold text-ink block mb-1.5">
                  Mobile number (10 digits)
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="9876543210"
                  aria-invalid={Boolean(errors.phone)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted tabular-nums"
                />
                {errors.phone && <p role="alert" className="text-xs text-status-danger mt-1">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="co-line1" className="text-xs font-semibold text-ink block mb-1.5">
                  Street address / building
                </label>
                <input
                  id="co-line1"
                  type="text"
                  autoComplete="street-address"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Flat, house no., street"
                  aria-invalid={Boolean(errors.line1)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
                {errors.line1 && <p role="alert" className="text-xs text-status-danger mt-1">{errors.line1}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="co-line2" className="text-xs font-semibold text-ink block mb-1.5">
                  Apartment, suite, landmark (optional)
                </label>
                <input
                  id="co-line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Near metro station / landmark"
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              <div>
                <label htmlFor="co-city" className="text-xs font-semibold text-ink block mb-1.5">
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  aria-invalid={Boolean(errors.city)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
                {errors.city && <p role="alert" className="text-xs text-status-danger mt-1">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="co-state" className="text-xs font-semibold text-ink block mb-1.5">
                  State
                </label>
                <KoraSelect
                  id="co-state"
                  ariaLabel="State"
                  value={state}
                  onValueChange={setState}
                  options={INDIAN_STATES.map((st) => ({ value: st, label: st }))}
                  className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-line-control text-sm text-ink"
                />
              </div>

              {/* Single PIN code input — ZERO duplicate box! */}
              <div className="sm:col-span-2">
                <label htmlFor="co-pin" className="text-xs font-semibold text-ink block mb-1.5">
                  PIN code (6 digits — calculates live delivery ETA)
                </label>
                <input
                  id="co-pin"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="e.g. 560038"
                  aria-invalid={Boolean(errors.pinCode)}
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted tabular-nums"
                />
                {errors.pinCode && <p role="alert" className="text-xs text-status-danger mt-1">{errors.pinCode}</p>}
                {liveEstimate && (
                  <p className="text-xs text-status-success font-medium mt-2" aria-live="polite">
                    {liveEstimate.zoneLabel} · Expected {liveEstimate.expectedDateText} ({liveEstimate.minDays}–{liveEstimate.maxDays} business days)
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="bg-card border border-line rounded-bento p-6 sm:p-7 space-y-4 shadow-soft">
            <h2 className="font-display text-xl font-medium text-ink">2. Payment method (preview)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: "upi", label: "UPI", sub: "GPay / PhonePe", Icon: Smartphone },
                  { id: "card", label: "Card", sub: "Visa / Mastercard", Icon: CreditCard },
                  { id: "cod", label: "Cash on Delivery", sub: "Pay at doorstep", Icon: Banknote },
                ] as const
              ).map(({ id, label, sub, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  aria-pressed={paymentMethod === id}
                  className={cn(
                    "p-4 rounded-2xl border text-left transition-colors",
                    paymentMethod === id
                      ? "border-accent bg-accent-soft"
                      : "border-line-control bg-canvas hover:bg-studio",
                  )}
                >
                  <Icon
                    size={18}
                    className={paymentMethod === id ? "text-accent-aa mb-2" : "text-ink mb-2"}
                  />
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{sub}</p>
                </button>
              ))}
            </div>

            {paymentMethod === "upi" && (
              <div>
                <label htmlFor="co-upi" className="text-xs font-semibold text-ink block mb-1.5">
                  UPI ID (optional for preview)
                </label>
                <input
                  id="co-upi"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                />
              </div>
            )}
          </section>
        </div>

        {/* Right: Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-card border border-line rounded-bento p-6 sm:p-7 space-y-5 shadow-soft">
          <h2 className="font-display text-xl font-medium text-ink">Order summary</h2>
          <ul className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {hydratedCart.map((item) => (
              <li
                key={`${item.product.id}-${item.variantId}-${item.size}`}
                className="flex items-center gap-3.5"
              >
                <img
                  src={item.image}
                  alt={`${item.product.name} in ${item.variantName}`}
                  className="w-14 h-[74px] rounded-xl object-cover bg-studio border border-line shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{item.product.name}</p>
                  <p className="text-xs text-ink-muted">
                    {item.variantName} · {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink tabular-nums">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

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
            <div className="flex justify-between pt-3 border-t border-line items-baseline">
              <span className="font-semibold text-ink">Total (incl. GST)</span>
              <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                {formatINR(subtotal + shippingFee)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
          >
            <Lock size={15} /> Place preview order
          </button>
        </aside>
      </form>
    </div>
  );
}
