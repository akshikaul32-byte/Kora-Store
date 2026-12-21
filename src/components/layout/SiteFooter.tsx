import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { subscribeNewsletter } from "@/services/newsletterService";
import { useOverlay } from "@/context/OverlayContext";

export function SiteFooter() {
  const { openConcierge } = useOverlay();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "added" | "exists" | "invalid">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    setStatus(res.status);
    if (res.ok && res.status === "added") setEmail("");
  };

  return (
    <footer className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-20">
      <div className="bg-card border border-line rounded-bento p-6 sm:p-10 lg:p-12 shadow-soft">
        {/* Newsletter top row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-line">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2">
              Studio Dispatch
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight mb-2">
              Quiet drops, early access.
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Receive notes when new small-batch linen runs and seasonal markdowns open.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
            <label htmlFor="footer-newsletter" className="sr-only">
              Email address
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="footer-newsletter"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== "idle") setStatus("idle");
                }}
                placeholder="name@example.com"
                aria-invalid={status === "invalid"}
                className="w-full sm:flex-1 h-12 shrink-0 px-4 rounded-full bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
              />
              <button
                type="submit"
                className="h-12 px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors inline-flex items-center justify-center gap-2 shrink-0"
              >
                {status === "added" || status === "exists" ? (
                  <>
                    <Check size={15} /> Subscribed
                  </>
                ) : (
                  <>
                    Subscribe <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
            {status === "invalid" && (
              <p role="alert" className="text-xs text-status-danger mt-2 pl-2">
                Enter a valid email address, like name@example.com.
              </p>
            )}
            {status === "added" && (
              <p role="status" className="text-xs text-status-success mt-2 pl-2">
                You are on the list for preview drop alerts.
              </p>
            )}
            {status === "exists" && (
              <p role="status" className="text-xs text-ink-secondary mt-2 pl-2">
                This email is already subscribed on this device.
              </p>
            )}
          </form>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10">
          <div className="col-span-2 md:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-display text-lg font-semibold tracking-[0.18em] text-ink mb-3"
            >
              KORA
              <span className="w-1.5 h-1.5 rounded-full bg-accent -mt-2" aria-hidden="true" />
            </Link>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-xs">
              Architectural everyday garments cut from unbleached linen, organic cotton, and heavyweight jersey. Bengaluru &amp; Mumbai.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/shop" className="hover:text-ink transition-colors">All 12 pieces</Link></li>
              <li><Link to="/shop?cat=men" className="hover:text-ink transition-colors">Men</Link></li>
              <li><Link to="/shop?cat=women" className="hover:text-ink transition-colors">Women</Link></li>
              <li><Link to="/shop?cat=streetwear" className="hover:text-ink transition-colors">Streetwear</Link></li>
              <li><Link to="/shop?sale=true" className="hover:text-ink transition-colors">Seasonal markdowns</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink mb-4">
              Customer care
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/my-orders" className="hover:text-ink transition-colors">My orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-ink transition-colors">Saved pieces</Link></li>
              <li><Link to="/cart" className="hover:text-ink transition-colors">Shopping bag</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => openConcierge("support")}
                  className="hover:text-ink transition-colors text-left"
                >
                  24-hour support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openConcierge("stylist")}
                  className="hover:text-ink transition-colors text-left"
                >
                  AI Stylist
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink mb-4">
              Studio
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/shop?filter=new" className="hover:text-ink transition-colors">New arrivals</Link></li>
              <li><Link to="/checkout" className="hover:text-ink transition-colors">Guest checkout</Link></li>
              <li><Link to="/admin" className="text-accent-aa font-medium hover:underline">Store admin console</Link></li>
              <li className="text-ink-muted">care@korawear.in</li>
            </ul>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p>© 2026 KORA Studio. Prices in INR inclusive of GST.</p>
          <p>14-day exchanges · Free shipping above ₹2,999 · UPI, Card &amp; COD</p>
        </div>
      </div>
    </footer>
  );
}
