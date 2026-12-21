import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  Package,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/context/OverlayContext";
import { queryProducts } from "@/services/productService";
import { formatINR, cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Shop", to: "/shop", matchCat: "" },
  { label: "Men", to: "/shop?cat=men", matchCat: "men" },
  { label: "Women", to: "/shop?cat=women", matchCat: "women" },
  { label: "Streetwear", to: "/shop?cat=streetwear", matchCat: "streetwear" },
];

export function SiteHeader() {
  const { totalItems, wishlist, pinCode } = useStore();
  const {
    openCartDrawer,
    openConcierge,
    mobileMenuOpen,
    setMobileMenuOpen,
    searchOpen,
    setSearchOpen,
  } = useOverlay();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [desktopFocused, setDesktopFocused] = useState(false);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const activeCat = new URLSearchParams(location.search).get("cat") || "";

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    return queryProducts({ search: query }).slice(0, 5);
  }, [query]);

  // Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.innerWidth >= 1024) {
          desktopInputRef.current?.focus();
          setDesktopFocused(true);
        } else {
          setSearchOpen(true);
        }
      } else if (e.key === "Escape") {
        setDesktopFocused(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => mobileInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  // Close desktop search dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDesktopFocused(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    setDesktopFocused(false);
    setSearchOpen(false);
    navigate(cleaned ? `/shop?q=${encodeURIComponent(cleaned)}` : "/shop");
  };

  const isNavActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (location.pathname !== "/shop") return false;
    return item.matchCat === activeCat;
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 lg:h-16 liquid-glass-bar">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile menu button + Brand Wordmark */}
          <div className="flex items-center gap-2 lg:gap-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-ink hover:bg-studio transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-display text-lg lg:text-xl font-semibold tracking-[0.18em] text-ink shrink-0"
              aria-label="KORA Home"
            >
              <span>KORA</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent -mt-2.5" aria-hidden="true" />
            </Link>

            {/* Primary Nav (Desktop) */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={cn(
                      "px-3.5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
                      active
                        ? "text-ink bg-studio"
                        : "text-ink-secondary hover:text-ink hover:bg-studio/60",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => openConcierge("stylist")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-accent-aa hover:bg-accent-soft transition-colors whitespace-nowrap"
              >
                <Sparkles size={14} aria-hidden="true" />
                AI Stylist
              </button>
            </nav>
          </div>

          {/* Right: Live Pill Search + Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Desktop live search combobox */}
            <div ref={searchBoxRef} className="hidden lg:block relative w-56 xl:w-64">
              <form onSubmit={submitSearch}>
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={desktopInputRef}
                  type="text"
                  value={query}
                  onFocus={() => setDesktopFocused(true)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search linen, shirts…"
                  aria-label="Search garments"
                  className="w-full h-10 pl-9 pr-12 rounded-full bg-card border border-line-control text-sm text-ink placeholder:text-ink-muted focus:border-accent-aa focus:outline-none transition-colors"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-ink-muted hover:text-ink"
                  >
                    <X size={13} />
                  </button>
                ) : (
                  <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-ink-muted border border-line-strong rounded px-1.5 py-0.5 pointer-events-none">
                    ⌘K
                  </kbd>
                )}
              </form>

              <AnimatePresence>
                {desktopFocused && query.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-80 bg-card border border-line-strong rounded-2xl shadow-elevated overflow-hidden z-50"
                  >
                    {matches.length > 0 ? (
                      <>
                        <div className="p-2 space-y-1">
                          {matches.map((p) => (
                            <Link
                              key={p.id}
                              to={`/product/${p.id}`}
                              onClick={() => {
                                setDesktopFocused(false);
                                setQuery("");
                              }}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-studio transition-colors"
                            >
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-11 h-14 rounded-lg object-cover bg-studio shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                                <p className="text-xs text-ink-muted capitalize">
                                  {p.category} · {p.gsm}
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-ink tabular-nums shrink-0">
                                {formatINR(p.price)}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={submitSearch}
                          className="w-full h-10 px-4 border-t border-line text-xs font-semibold text-accent-aa hover:bg-accent-soft flex items-center justify-between transition-colors"
                        >
                          <span>See all results for “{query.trim()}”</span>
                          <ArrowUpRight size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="p-5 text-center">
                        <p className="text-sm text-ink-secondary mb-2">
                          No pieces matched “{query.trim()}”.
                        </p>
                        <Link
                          to="/shop"
                          onClick={() => setDesktopFocused(false)}
                          className="text-xs font-semibold text-accent-aa hover:underline"
                        >
                          Browse all 12 pieces
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile search toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search garments"
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full text-ink hover:bg-studio transition-colors"
            >
              <Search size={19} />
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label={`Saved pieces, ${wishlist.length} items`}
              className="relative hidden sm:flex w-11 h-11 items-center justify-center rounded-full text-ink hover:bg-studio transition-colors"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Bag Drawer trigger */}
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Open bag, ${totalItems} items`}
              className="relative w-11 h-11 flex items-center justify-center rounded-full text-ink hover:bg-studio transition-colors"
            >
              <ShoppingBag size={19} />
              {totalItems > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-aa text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Account dropdown (My Orders + Store Admin) */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label="Account, orders, and store admin menu"
                  className="hidden sm:inline-flex items-center gap-1 h-10 pl-3 pr-2.5 rounded-full border border-line-control bg-card text-sm font-medium text-ink hover:bg-studio transition-colors"
                >
                  <User size={16} aria-hidden="true" />
                  <ChevronDown size={14} className="text-ink-muted" aria-hidden="true" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="w-52 bg-card border border-line-strong rounded-2xl shadow-elevated p-1.5 z-50"
                >
                  <DropdownMenu.Item asChild>
                    <Link
                      to="/my-orders"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-ink hover:bg-studio focus:bg-studio outline-none cursor-pointer"
                    >
                      <Package size={16} className="text-ink-secondary" />
                      My orders
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      to="/wishlist"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-ink hover:bg-studio focus:bg-studio outline-none cursor-pointer"
                    >
                      <Heart size={16} className="text-ink-secondary" />
                      Saved pieces ({wishlist.length})
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="h-px bg-line my-1.5" />
                  <DropdownMenu.Item asChild>
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-accent-aa hover:bg-accent-soft focus:bg-accent-soft outline-none cursor-pointer"
                    >
                      <ShieldCheck size={16} />
                      Store admin
                    </Link>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      </header>

      {/* Mobile Search Sheet */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-ink/30"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="bg-canvas border-b border-line-strong p-4 shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={submitSearch} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
                  />
                  <input
                    ref={mobileInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search shirts, linen, cargo…"
                    className="w-full h-11 pl-10 pr-4 rounded-full bg-card border border-line-control text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="h-11 px-4 rounded-full text-sm font-medium text-ink hover:bg-studio"
                >
                  Cancel
                </button>
              </form>

              {query.trim().length > 0 && (
                <div className="mt-3 max-h-72 overflow-y-auto space-y-1">
                  {matches.length > 0 ? (
                    matches.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.id}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery("");
                        }}
                        className="flex items-center gap-3 p-2 rounded-xl bg-card border border-line"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-11 h-14 rounded-lg object-cover bg-studio shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                          <p className="text-xs text-ink-muted tabular-nums">{formatINR(p.price)}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-ink-secondary py-4 text-center">
                      No pieces matched “{query.trim()}”.
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Sheet (opaque canvas — zero text bleed!) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-ink/40"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="w-[310px] max-w-[86vw] h-full bg-canvas border-r border-line-strong flex flex-col shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 flex items-center justify-between border-b border-line">
                <span className="font-display text-lg font-semibold tracking-[0.18em] text-ink inline-flex items-center gap-1.5">
                  KORA
                  <span className="w-1.5 h-1.5 rounded-full bg-accent -mt-2" />
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-ink hover:bg-studio"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between min-h-[48px] px-4 rounded-2xl text-base font-medium transition-colors",
                      isNavActive(item) ? "bg-studio text-ink" : "text-ink hover:bg-studio/70",
                    )}
                  >
                    {item.label}
                    <ArrowUpRight size={16} className="text-ink-muted" />
                  </Link>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openConcierge("stylist");
                  }}
                  className="w-full flex items-center justify-between min-h-[48px] px-4 rounded-2xl text-base font-medium text-accent-aa bg-accent-soft mt-2"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles size={16} /> AI Stylist
                  </span>
                  <ArrowUpRight size={16} />
                </button>

                <div className="my-4 h-px bg-line" />

                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl text-sm font-medium text-ink hover:bg-studio"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Heart size={17} /> Saved pieces
                  </span>
                  <span className="text-xs font-semibold text-ink-muted tabular-nums">
                    {wishlist.length}
                  </span>
                </Link>
                <Link
                  to="/my-orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-h-[48px] px-4 rounded-2xl text-sm font-medium text-ink hover:bg-studio"
                >
                  <Package size={17} /> My orders
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openConcierge("support");
                  }}
                  className="w-full flex items-center gap-2.5 min-h-[48px] px-4 rounded-2xl text-sm font-medium text-ink hover:bg-studio"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  24-hour support
                </button>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-h-[48px] px-4 rounded-2xl text-sm font-medium text-accent-aa hover:bg-accent-soft"
                >
                  <ShieldCheck size={17} /> Store admin
                </Link>
              </nav>

              <div className="p-4 border-t border-line text-xs text-ink-muted">
                {pinCode ? `Delivering to PIN ${pinCode}` : "Free shipping across India above ₹2,999"}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
