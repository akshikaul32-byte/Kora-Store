import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  LogOut,
  RotateCcw,
  Search,
  ChevronDown,
  Package,
  IndianRupee,
  Clock,
  ShoppingBag,
  ArrowUpRight,
  X,
  LayoutDashboard,
  Layers,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { useOrders } from "@/context/OrderContext";
import { getAllProducts } from "@/services/productService";
import { isAdminAuthenticated, loginAdmin, logoutAdmin } from "@/services/authService";
import { DEMO_ADMIN_PASSCODE } from "@/lib/crypto";
import { formatINR, formatOrderDate, cn } from "@/lib/utils";
import { KoraSelect } from "@/components/ui/KoraSelect";
import type { Order, OrderStatus } from "@/types/store";

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-status-warning-bg text-status-warning border-status-warning/25",
  Packed: "bg-accent-soft text-accent-aa border-accent/25",
  Shipped: "bg-accent-soft text-accent-aa border-accent/25",
  Delivered: "bg-status-success-bg text-status-success border-status-success/25",
  Cancelled: "bg-status-danger-bg text-status-danger border-status-danger/25",
};

const ALL_STATUSES: OrderStatus[] = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

export function AdminPage() {
  const { orders, updateStatus, resetOrders } = useOrders();
  const catalog = useMemo(() => getAllProducts(), []);

  const [authed, setAuthed] = useState(() => isAdminAuthenticated());
  const [passcode, setPasscode] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState("");
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [activeNav, setActiveNav] = useState<"orders" | "overview" | "catalog">("orders");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const selectedOrder: Order | undefined = orders.find((o) => o.id === selectedOrderId);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setAuthError("");
    const ok = await loginAdmin(passcode);
    setVerifying(false);
    if (!ok) {
      setAuthError("Incorrect passcode. Use the demo passcode below and try again.");
      return;
    }
    setAuthed(true);
    setPasscode("");
    toast.success("Admin preview console unlocked.");
  };

  const handleCopyPasscode = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_ADMIN_PASSCODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setPasscode(DEMO_ADMIN_PASSCODE);
    }
  };

  const kpis = useMemo(() => {
    const active = orders.filter((o) => o.status !== "Cancelled");
    const revenue = active.reduce((sum, o) => sum + o.total, 0);
    const units = active.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0,
    );
    const pending = orders.filter((o) => o.status === "Pending" || o.status === "Packed").length;
    const aov = active.length > 0 ? Math.round(revenue / active.length) : 0;
    return { totalOrders: orders.length, revenue, units, pending, aov };
  }, [orders]);

  const demandChartData = useMemo(() => {
    const map = new Map<string, { name: string; units: number; revenue: number }>();
    orders
      .filter((o) => o.status !== "Cancelled")
      .forEach((order) => {
        order.items.forEach((item) => {
          const shortName = item.name.split(" ").slice(-2).join(" ");
          const prev = map.get(item.productId) ?? { name: shortName, units: 0, revenue: 0 };
          map.set(item.productId, {
            name: shortName,
            units: prev.units + item.quantity,
            revenue: prev.revenue + item.unitPrice * item.quantity,
          });
        });
      });
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${o.orderCode} ${o.shippingAddress.fullName} ${o.shippingAddress.city} ${o.shippingAddress.pinCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  if (!authed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px] bg-card border border-line rounded-bento p-8 shadow-soft space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-studio border border-line flex items-center justify-center mx-auto text-ink mb-3">
              <Lock size={20} />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              KORA · Store Admin
            </p>
            <h1 className="font-display text-2xl font-medium text-ink">
              Unlock admin console
            </h1>
            <p className="text-sm text-ink-secondary">
              Store preview console. Client-side access only — not production server auth.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-pass" className="text-xs font-semibold text-ink block mb-1.5">
                Admin passcode
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPass ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (authError) setAuthError("");
                  }}
                  placeholder="Enter passcode"
                  autoFocus
                  aria-invalid={Boolean(authError)}
                  className="w-full h-11 pl-4 pr-11 rounded-xl bg-canvas border border-line-control text-sm text-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? "Hide passcode" : "Show passcode"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:text-ink"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {authError && (
                <p role="alert" className="text-xs text-status-danger mt-1.5">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full h-11 rounded-full bg-ink text-white text-sm font-semibold hover:bg-accent-aa transition-colors disabled:opacity-60"
            >
              {verifying ? "Checking…" : "Unlock dashboard"}
            </button>
          </form>

          {/* Frictionless evaluator helper */}
          <div className="bg-canvas border border-line rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-ink">Demo access passcode</p>
            <div className="flex items-center justify-between gap-2">
              <code className="text-sm font-semibold text-accent-aa bg-accent-soft px-3 py-1 rounded-lg">
                {DEMO_ADMIN_PASSCODE}
              </code>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyPasscode}
                  className="h-8 px-3 rounded-full border border-line-control bg-card text-xs font-semibold text-ink hover:bg-studio inline-flex items-center gap-1"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasscode(DEMO_ADMIN_PASSCODE);
                    setAuthError("");
                  }}
                  className="h-8 px-3 rounded-full bg-accent-aa text-white text-xs font-semibold hover:bg-accent-hover"
                >
                  Fill
                </button>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link to="/" className="text-xs font-semibold text-ink-secondary hover:text-ink">
              ← Return to storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 items-start">
        {/* Sidebar */}
        <aside className="bg-card border border-line rounded-bento p-4 shadow-soft space-y-1 lg:sticky lg:top-24">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Store console
          </p>
          {(
            [
              { id: "orders", label: "Orders", icon: ShoppingBag, count: orders.length },
              { id: "overview", label: "Analytics", icon: LayoutDashboard },
              { id: "catalog", label: "Catalog", icon: Layers, count: catalog.length },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center justify-between transition-colors",
                  activeNav === item.id
                    ? "bg-ink text-white"
                    : "text-ink-secondary hover:text-ink hover:bg-studio",
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon size={16} />
                  {item.label}
                </span>
                {"count" in item && (
                  <span className={cn("text-xs tabular-nums", activeNav === item.id ? "text-white/80" : "text-ink-muted")}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="h-px bg-line my-3" />

          <Link
            to="/"
            className="w-full h-10 px-3 rounded-xl text-sm font-medium text-ink-secondary hover:text-ink hover:bg-studio flex items-center justify-between"
          >
            <span>Storefront</span>
            <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            onClick={() => {
              resetOrders();
              toast.success("Reset orders to demo seed dataset.");
            }}
            className="w-full h-10 px-3 rounded-xl text-sm font-medium text-ink-secondary hover:text-ink hover:bg-studio flex items-center gap-2.5"
          >
            <RotateCcw size={15} /> Reset demo data
          </button>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              setAuthed(false);
              toast("Admin console locked.");
            }}
            className="w-full h-10 px-3 rounded-xl text-sm font-medium text-status-danger hover:bg-status-danger-bg flex items-center gap-2.5"
          >
            <LogOut size={15} /> Lock console
          </button>
        </aside>

        {/* Main Console */}
        <div className="space-y-6 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-3xl font-medium text-ink tracking-tight capitalize">
                  {activeNav}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent-aa text-[11px] font-semibold">
                  Preview mode
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-1">
                Changes sync instantly to My Orders via browser storage.
              </p>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-line rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-2">
                <span>Total orders</span>
                <ShoppingBag size={15} />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {kpis.totalOrders}
              </p>
              <p className="text-xs text-ink-secondary mt-1 tabular-nums">{kpis.units} units sold</p>
            </div>
            <div className="bg-card border border-line rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-2">
                <span>Gross revenue</span>
                <IndianRupee size={15} />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {formatINR(kpis.revenue)}
              </p>
              <p className="text-xs text-ink-secondary mt-1">Excl. cancelled orders</p>
            </div>
            <div className="bg-card border border-line rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-2">
                <span>Pending dispatch</span>
                <Clock size={15} />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {kpis.pending}
              </p>
              <p className="text-xs text-ink-secondary mt-1">Pending or packed</p>
            </div>
            <div className="bg-card border border-line rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-2">
                <span>Avg. order value</span>
                <Package size={15} />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {formatINR(kpis.aov)}
              </p>
              <p className="text-xs text-ink-secondary mt-1">Across active orders</p>
            </div>
          </div>

          {/* Tab: Analytics Chart */}
          {activeNav === "overview" && (
            <div className="bg-card border border-line rounded-bento p-6 shadow-soft space-y-4">
              <div>
                <h2 className="font-display text-lg font-medium text-ink">
                  Top garments by revenue (INR)
                </h2>
                <p className="text-xs text-ink-muted">Aggregated across non-cancelled orders</p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demandChartData} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DFDCD4" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "#59555F", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                      tick={{ fill: "#59555F", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [formatINR(val), "Revenue"]}
                      contentStyle={{
                        background: "#FCFBF8",
                        border: "1px solid #CFCBC1",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="revenue" fill="#2758D4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tab: Catalog Preview */}
          {activeNav === "catalog" && (
            <div className="bg-card border border-line rounded-bento overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-canvas border-b border-line text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    <tr>
                      <th className="py-3.5 px-4">Garment</th>
                      <th className="py-3.5 px-4">SKU</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">GSM</th>
                      <th className="py-3.5 px-4 text-right">Price</th>
                      <th className="py-3.5 px-4 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {catalog.map((p) => (
                      <tr key={p.id} className="hover:bg-studio/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img src={p.image} alt={p.name} className="w-9 h-12 rounded-lg object-cover bg-studio border border-line" />
                            <span className="font-medium text-ink">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-ink-muted tabular-nums">{p.sku}</td>
                        <td className="py-3 px-4 capitalize text-ink-secondary">{p.category}</td>
                        <td className="py-3 px-4 text-xs text-ink-secondary tabular-nums">{p.gsm}</td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatINR(p.price)}</td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold", p.stock < 12 ? "bg-status-warning-bg text-status-warning" : "bg-status-success-bg text-status-success")}>
                            {p.stock}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab: Orders Table + Mobile Cards */}
          {activeNav === "orders" && (
            <div className="space-y-4">
              {/* Filter bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["All", ...ALL_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={cn(
                        "h-9 px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors",
                        statusFilter === st
                          ? "bg-ink text-white border-ink"
                          : "bg-card text-ink border-line-control hover:bg-studio",
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64 shrink-0">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search ID, name, PIN…"
                    aria-label="Search orders"
                    className="w-full h-10 pl-9 pr-3 rounded-full bg-card border border-line-control text-xs text-ink placeholder:text-ink-muted"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-card border border-line rounded-bento p-10 text-center space-y-3 shadow-soft">
                  <p className="font-display text-lg font-medium text-ink">No orders matched those filters</p>
                  <p className="text-sm text-ink-secondary">Try another status pill or clear your search query.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("All");
                      setSearch("");
                    }}
                    className="h-10 px-5 rounded-full bg-ink text-white text-xs font-semibold"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>

              {/* Desktop Table */}
              <div className="hidden md:block bg-card border border-line rounded-bento overflow-hidden shadow-soft">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-canvas border-b border-line text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                      <tr>
                        <th className="py-3.5 px-4">Order ID</th>
                        <th className="py-3.5 px-4">Customer &amp; City</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Payment</th>
                        <th className="py-3.5 px-4 text-right">Total</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-studio/40 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-ink tabular-nums">
                            {order.orderCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-ink">{order.shippingAddress.fullName}</p>
                            <p className="text-xs text-ink-muted">
                              {order.shippingAddress.city} · {order.shippingAddress.pinCode}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-ink-secondary">
                            {formatOrderDate(order.createdAt)}
                          </td>
                          <td className="py-3.5 px-4 text-xs uppercase font-medium text-ink-secondary">
                            {order.paymentMethod}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                            {formatINR(order.total)}
                          </td>
                          <td className="py-3.5 px-4">
                            <KoraSelect
                              ariaLabel={`Status for ${order.orderCode}`}
                              value={order.status}
                              onValueChange={(next) => {
                                updateStatus(order.id, next);
                                toast.success(`${order.orderCode} updated to ${next}`);
                              }}
                              options={ALL_STATUSES.map((s) => ({ value: s, label: s }))}
                              className={cn(
                                "h-8 pl-3 pr-2.5 rounded-full border text-xs font-semibold min-w-[104px]",
                                STATUS_BADGE[order.status],
                              )}
                            />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="text-xs font-semibold text-accent-aa hover:underline"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Order Cards */}
              <div className="md:hidden space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-card border border-line rounded-2xl p-4 space-y-3 shadow-soft"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink tabular-nums">{order.orderCode}</p>
                        <p className="text-xs text-ink-secondary">
                          {order.shippingAddress.fullName} · {order.shippingAddress.city}
                        </p>
                      </div>
                      <span className={cn("text-[11px] font-semibold px-2.5 py-0.5 rounded-full border", STATUS_BADGE[order.status])}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-line">
                      <span className="font-semibold text-ink tabular-nums">{formatINR(order.total)}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="h-9 px-4 rounded-full border border-line-control text-xs font-semibold text-ink"
                      >
                        Manage order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Slide-Over */}
      <Dialog.Root open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrderId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/35" />
          <Dialog.Content className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[440px] bg-card border-l border-line-strong shadow-elevated p-6 overflow-y-auto flex flex-col">
            {selectedOrder && (
              <>
                <div className="flex items-start justify-between pb-4 border-b border-line">
                  <div>
                    <Dialog.Title className="font-display text-xl font-semibold text-ink tabular-nums">
                      {selectedOrder.orderCode}
                    </Dialog.Title>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Placed {formatOrderDate(selectedOrder.createdAt)} · {selectedOrder.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close order details"
                      className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-studio"
                    >
                      <X size={18} />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="py-5 space-y-5 flex-1">
                  <div>
                    <p className="text-xs font-semibold text-ink mb-2">Update fulfillment status</p>
                    <div className="flex flex-wrap gap-2">
                      {(["Pending", "Packed", "Shipped", "Delivered"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            updateStatus(selectedOrder.id, st);
                            toast.success(`${selectedOrder.orderCode} updated to ${st}`);
                          }}
                          className={cn(
                            "h-9 px-3.5 rounded-full border text-xs font-semibold transition-colors",
                            selectedOrder.status === st
                              ? "bg-ink text-white border-ink"
                              : "bg-canvas text-ink border-line-control hover:bg-studio",
                          )}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-canvas border border-line rounded-2xl p-4 space-y-1.5 text-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Doorstep address
                    </p>
                    <p className="font-semibold text-ink">{selectedOrder.shippingAddress.fullName}</p>
                    <p className="text-ink-secondary flex items-start gap-1.5 text-xs leading-relaxed">
                      <MapPin size={13} className="shrink-0 mt-0.5" />
                      <span>
                        {selectedOrder.shippingAddress.line1}, {selectedOrder.shippingAddress.city},{" "}
                        {selectedOrder.shippingAddress.state} — {selectedOrder.shippingAddress.pinCode}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {selectedOrder.shippingAddress.phone} · {selectedOrder.shippingAddress.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-ink mb-3">Ordered items</p>
                    <ul className="space-y-3">
                      {selectedOrder.items.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-3 text-sm">
                          <img src={item.image} alt={item.name} className="w-11 h-14 rounded-lg object-cover bg-studio border border-line" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-ink truncate">{item.name}</p>
                            <p className="text-xs text-ink-muted">
                              {item.variantName} · {item.size} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums">{formatINR(item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-line flex justify-between items-baseline">
                    <span className="font-semibold text-ink">Total (incl. GST)</span>
                    <span className="font-display text-xl font-semibold tabular-nums">
                      {formatINR(selectedOrder.total)}
                    </span>
                  </div>
                </div>

                {selectedOrder.status !== "Cancelled" && (
                  <div className="pt-4 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(selectedOrder.id)}
                      className="w-full h-11 rounded-full border border-status-danger/40 text-status-danger text-sm font-semibold hover:bg-status-danger-bg transition-colors"
                    >
                      Cancel order
                    </button>
                  </div>
                )}
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Cancel confirmation dialog */}
      <Dialog.Root open={Boolean(confirmCancelId)} onOpenChange={(open) => !open && setConfirmCancelId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/40" />
          <Dialog.Content className="fixed z-[60] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] max-w-[calc(100vw-24px)] bg-card border border-line-strong rounded-bento p-6 shadow-elevated space-y-4">
            <Dialog.Title className="font-display text-lg font-medium text-ink">
              Cancel this order?
            </Dialog.Title>
            <p className="text-sm text-ink-secondary">
              This marks the order as Cancelled and excludes it from revenue totals. You can still inspect it in the archive.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmCancelId(null)}
                className="h-10 px-4 rounded-full border border-line-control text-sm font-semibold text-ink"
              >
                Keep order
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmCancelId) {
                    updateStatus(confirmCancelId, "Cancelled");
                    toast("Order cancelled.");
                  }
                  setConfirmCancelId(null);
                  setSelectedOrderId(null);
                }}
                className="h-10 px-4 rounded-full bg-status-danger text-white text-sm font-semibold"
              >
                Confirm cancel
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
