import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, MessageCircle, X, Send, ArrowUpRight, ChevronDown } from "lucide-react";
import { useOverlay } from "@/context/OverlayContext";
import { useOrders } from "@/context/OrderContext";
import { getAllProducts, getProductById } from "@/services/productService";
import { recommendProducts } from "@/lib/stylistEngine";
import { getChatbotReply } from "@/lib/chatbotEngine";
import { formatINR, cn } from "@/lib/utils";
import type { StylistPreferences } from "@/types/store";

interface ChatMsg {
  id: string;
  sender: "bot" | "user";
  text: string;
  suggestions?: string[];
}

export function ConciergeDrawer() {
  const location = useLocation();
  const {
    conciergeOpen,
    conciergeTab,
    stylistPrefill,
    openConcierge,
    setConciergeTab,
    closeConcierge,
    hasBlockingOverlay,
  } = useOverlay();
  const { findOrderByCode } = useOrders();

  // Suppress floating trigger on /checkout, /admin, and whenever any overlay is open
  const suppressFab =
    hasBlockingOverlay ||
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/admin");

  // AI Stylist state
  const [prefs, setPrefs] = useState<StylistPreferences>({
    category: "all",
    occasion: "any",
    budget: "any",
    onSaleOnly: false,
    query: "",
  });

  useEffect(() => {
    if (stylistPrefill) {
      setPrefs((prev) => ({ ...prev, query: stylistPrefill }));
    }
  }, [stylistPrefill]);

  const products = useMemo(() => getAllProducts(), []);
  const recommendations = useMemo(
    () => recommendProducts(products, prefs, 3),
    [products, prefs],
  );

  // Support Chatbot state
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hello — I'm the KORA 24-hour assistant. Check delivery for any 6-digit Indian PIN, track an order code (like KORA-2026-1001), or ask about sizing and exchanges.",
      suggestions: [
        "Check PIN 560001",
        "Track KORA-2026-1001",
        "14-day exchange policy?",
        "Size guide?",
      ],
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conciergeOpen && conciergeTab === "support") {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, conciergeOpen, conciergeTab]);

  const sendChat = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = getChatbotReply(trimmed, { findOrderByCode });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
      { id: `b-${Date.now() + 1}`, sender: "bot", text: reply.text, suggestions: reply.suggestions },
    ]);
    setChatInput("");
  };

  return (
    <>
      {/* Single unified bottom-right trigger (never overlaps footer/sort/CTAs) */}
      {!suppressFab && (
        <div
          className="fixed right-4 sm:right-5 z-30"
          style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={() => openConcierge("stylist")}
            aria-label="Open AI Stylist and 24-hour Support"
            className="h-12 w-12 sm:w-auto sm:px-5 rounded-full liquid-glass-dark text-white hover:bg-accent-aa transition-colors inline-flex items-center justify-center gap-2 text-sm font-semibold"
          >
            <Sparkles size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Stylist &amp; Help</span>
          </button>
        </div>
      )}

      {/* Unified Concierge Slide-Over Drawer */}
      <Dialog.Root open={conciergeOpen} onOpenChange={(open) => !open && closeConcierge()}>
        <AnimatePresence>
          {conciergeOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="fixed inset-0 z-50 bg-ink/35"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.aside
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[430px] bg-card border-l border-line-strong shadow-elevated flex flex-col focus:outline-none"
                >
                  {/* Drawer header + segmented switch */}
                  <div className="p-4 border-b border-line shrink-0 space-y-3">
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="font-display text-lg font-medium text-ink">
                        KORA Concierge
                      </Dialog.Title>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close concierge"
                          className="w-10 h-10 -mr-1 rounded-full flex items-center justify-center text-ink hover:bg-studio"
                        >
                          <X size={18} />
                        </button>
                      </Dialog.Close>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Concierge mode"
                      className="grid grid-cols-2 p-1 rounded-full bg-studio border border-line"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={conciergeTab === "stylist"}
                        onClick={() => setConciergeTab("stylist")}
                        className={cn(
                          "h-9 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors",
                          conciergeTab === "stylist"
                            ? "bg-card text-ink shadow-soft"
                            : "text-ink-secondary hover:text-ink",
                        )}
                      >
                        <Sparkles size={13} /> AI Stylist
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={conciergeTab === "support"}
                        onClick={() => setConciergeTab("support")}
                        className={cn(
                          "h-9 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors",
                          conciergeTab === "support"
                            ? "bg-card text-ink shadow-soft"
                            : "text-ink-secondary hover:text-ink",
                        )}
                      >
                        <MessageCircle size={13} /> 24h Support
                      </button>
                    </div>
                  </div>

                  {/* Tab 1: AI Stylist */}
                  {conciergeTab === "stylist" ? (
                    <div className="flex-1 overflow-y-auto p-5 space-y-5">
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        Style matches ranked from your prompt, occasion, fabric, and INR budget band.
                      </p>

                      <div>
                        <label htmlFor="stylist-prompt" className="text-xs font-semibold text-ink block mb-1.5">
                          Describe what you need
                        </label>
                        <input
                          id="stylist-prompt"
                          type="text"
                          value={prefs.query ?? ""}
                          onChange={(e) => setPrefs((p) => ({ ...p, query: e.target.value }))}
                          placeholder="e.g. breathable linen for summer office"
                          className="w-full h-11 px-4 rounded-xl bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="stylist-cat" className="text-xs font-semibold text-ink block mb-1.5">
                            Category
                          </label>
                          <div className="relative">
                            <select
                              id="stylist-cat"
                              value={prefs.category}
                              onChange={(e) =>
                                setPrefs((p) => ({
                                  ...p,
                                  category: e.target.value as StylistPreferences["category"],
                                }))
                              }
                              className="kora-select w-full h-11 pl-3 pr-8 rounded-xl bg-canvas border border-line-control text-sm text-ink cursor-pointer"
                            >
                              <option value="all">All categories</option>
                              <option value="men">Men</option>
                              <option value="women">Women</option>
                              <option value="streetwear">Streetwear</option>
                            </select>
                            <ChevronDown size={14} aria-hidden="true" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="stylist-occ" className="text-xs font-semibold text-ink block mb-1.5">
                            Occasion
                          </label>
                          <div className="relative">
                            <select
                              id="stylist-occ"
                              value={prefs.occasion}
                              onChange={(e) =>
                                setPrefs((p) => ({
                                  ...p,
                                  occasion: e.target.value as StylistPreferences["occasion"],
                                }))
                              }
                              className="kora-select w-full h-11 pl-3 pr-8 rounded-xl bg-canvas border border-line-control text-sm text-ink cursor-pointer"
                            >
                              <option value="any">Any occasion</option>
                              <option value="everyday">Everyday</option>
                              <option value="office">Office</option>
                              <option value="evening">Evening</option>
                              <option value="travel">Travel</option>
                              <option value="weekend">Weekend</option>
                            </select>
                            <ChevronDown size={14} aria-hidden="true" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-ink mb-2">Budget band</p>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { value: "any", label: "Any" },
                              { value: "affordable", label: "Under ₹3,000" },
                              { value: "mid", label: "₹3,000–₹4,299" },
                              { value: "premium", label: "₹4,300+" },
                            ] as const
                          ).map((b) => (
                            <button
                              key={b.value}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, budget: b.value }))}
                              aria-pressed={prefs.budget === b.value}
                              className={cn(
                                "h-9 px-3 rounded-full border text-xs font-semibold transition-colors",
                                prefs.budget === b.value
                                  ? "bg-ink text-white border-ink"
                                  : "bg-canvas text-ink border-line-control hover:bg-studio",
                              )}
                            >
                              {b.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setPrefs((p) => ({ ...p, onSaleOnly: !p.onSaleOnly }))}
                            aria-pressed={prefs.onSaleOnly}
                            className={cn(
                              "h-9 px-3 rounded-full border text-xs font-semibold transition-colors",
                              prefs.onSaleOnly
                                ? "bg-status-danger text-white border-status-danger"
                                : "bg-canvas text-ink border-line-control hover:bg-studio",
                            )}
                          >
                            On sale only
                          </button>
                        </div>
                      </div>

                      {/* Results */}
                      <div className="pt-4 border-t border-line space-y-3" aria-live="polite">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-sm font-semibold text-ink">
                            Top style matches
                          </h3>
                          {recommendations.relaxedNotice && (
                            <span className="text-[11px] text-ink-muted">
                              {recommendations.relaxedNotice}
                            </span>
                          )}
                        </div>
                        {recommendations.items.map(({ productId, score, reasons }) => {
                          const p = getProductById(productId);
                          if (!p) return null;
                          return (
                            <Link
                              key={p.id}
                              to={`/product/${p.id}`}
                              onClick={closeConcierge}
                              className="flex gap-3.5 p-3 rounded-2xl bg-canvas border border-line hover:border-line-strong transition-colors group"
                            >
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-16 h-22 rounded-xl object-cover bg-studio shrink-0 aspect-[3/4]"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-display text-sm font-medium text-ink group-hover:text-accent-aa line-clamp-1">
                                    {p.name}
                                  </p>
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-accent-soft text-accent-aa tabular-nums shrink-0">
                                    {score}% match
                                  </span>
                                </div>
                                <p className="text-sm font-semibold text-ink tabular-nums mt-0.5">
                                  {formatINR(p.price)}
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {reasons.map((r) => (
                                    <span
                                      key={r}
                                      className="text-[11px] px-2 py-0.5 rounded-md bg-card border border-line text-ink-secondary"
                                    >
                                      {r}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <ArrowUpRight size={15} className="text-ink-muted shrink-0 self-center" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Tab 2: 24h Support Chatbot */
                    <div className="flex-1 flex flex-col min-h-0">
                      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-canvas" aria-live="polite">
                        {messages.map((msg) => (
                          <div key={msg.id} className="space-y-2">
                            <div
                              className={cn(
                                "flex",
                                msg.sender === "user" ? "justify-end" : "justify-start",
                              )}
                            >
                              <div
                                className={cn(
                                  "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                                  msg.sender === "user"
                                    ? "bg-ink text-white"
                                    : "bg-card border border-line text-ink",
                                )}
                              >
                                {msg.text}
                              </div>
                            </div>
                            {msg.suggestions && msg.id === messages[messages.length - 1]?.id && (
                              <div className="flex flex-wrap gap-1.5">
                                {msg.suggestions.map((chip) => (
                                  <button
                                    key={chip}
                                    type="button"
                                    onClick={() => sendChat(chip)}
                                    className="px-3 h-8 rounded-full bg-accent-soft border border-accent/25 text-xs font-semibold text-accent-aa hover:bg-accent-aa hover:text-white transition-colors"
                                  >
                                    {chip}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                        <div ref={endRef} />
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          sendChat(chatInput);
                        }}
                        className="p-3.5 border-t border-line bg-card flex gap-2 shrink-0"
                      >
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="Ask about PIN, size, order code…"
                          aria-label="Message 24-hour support"
                          className="flex-1 h-11 px-4 rounded-full bg-canvas border border-line-control text-sm text-ink placeholder:text-ink-muted"
                        />
                        <button
                          type="submit"
                          aria-label="Send message"
                          className="w-11 h-11 rounded-full bg-accent-aa text-white hover:bg-accent-hover transition-colors flex items-center justify-center shrink-0"
                        >
                          <Send size={16} />
                        </button>
                      </form>
                    </div>
                  )}
                </motion.aside>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </>
  );
}
