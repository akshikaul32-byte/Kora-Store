import { estimateDelivery } from "./delivery";
import { formatINR } from "./utils";
import type { Order } from "@/types/store";

export interface BotReply {
  text: string;
  suggestions?: string[];
}

export interface ChatbotContext {
  findOrderByCode: (code: string) => Order | undefined;
}

const DEFAULT_SUGGESTIONS = [
  "Check PIN 560001",
  "Track KORA-2026-1001",
  "14-day exchange policy?",
  "Size guide?",
];

export function getChatbotReply(rawInput: string, ctx: ChatbotContext): BotReply {
  const cleaned = rawInput.trim().slice(0, 300).replace(/\s+/g, " ");
  if (!cleaned) {
    return {
      text: "Type a question about sizing, shipping PIN codes, exchanges, or an order code (for example, KORA-2026-1001).",
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  // 1. Live order lookup (KORA-2026-1001)
  const orderMatch = cleaned.match(/\bKORA-\d{4}-\d{3,6}\b/i);
  if (orderMatch) {
    const code = orderMatch[0].toUpperCase();
    const order = ctx.findOrderByCode(code);
    if (order) {
      const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
      return {
        text: `${order.orderCode} is currently ${order.status}. ${count} ${count === 1 ? "piece" : "pieces"} · ${formatINR(order.total)} · ${order.deliveryEstimate.zoneLabel} (${order.deliveryEstimate.expectedDateText}).`,
        suggestions: ["14-day exchange policy?", "Cancel or edit order?", "Check another PIN"],
      };
    }
    return {
      text: `We couldn't find ${code} on this device yet. Double-check the order code (example: KORA-2026-1001) or open My Orders from the Account menu.`,
      suggestions: ["Track KORA-2026-1001", "Check PIN 400001"],
    };
  }

  // 2. Direct 6-digit Indian PIN check
  const pinMatch = cleaned.match(/\b([1-9]\d{5})\b/);
  if (pinMatch) {
    const estimate = estimateDelivery(pinMatch[1], 0);
    if (estimate) {
      return {
        text: `Delivery to ${estimate.pinCode} (${estimate.zoneLabel}): ${estimate.minDays}–${estimate.maxDays} business days (${estimate.expectedDateText}). Free shipping on orders above ₹2,999${estimate.codAvailable ? ", and Cash on Delivery is available." : "."}`,
        suggestions: ["Size guide?", "14-day exchange policy?", "Payment options?"],
      };
    }
  }

  // 3. Priority-ordered \b-hardened regex intents
  if (/\b(returns?|refunds?|exchanges?|replace(?:ment)?|damaged)\b/i.test(cleaned)) {
    return {
      text: "KORA offers easy 14-day size exchanges and returns from delivery date. Keep garments unworn with the numbered paper hang-tag intact.",
      suggestions: ["Size guide?", "Check PIN 400001", "Track KORA-2026-1001"],
    };
  }

  if (/\b(ship(?:ping|ped)?|deliver(?:y|ed)?|dispatch|courier|eta|pin\s?code)\b/i.test(cleaned)) {
    return {
      text: "Metro hubs (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Pune, Kolkata, Ahmedabad) deliver in 2–3 business days; Tier-2 hubs in 4–5 days; standard pan-India in 5–6 days. Send a 6-digit PIN code here for an exact window.",
      suggestions: ["Check PIN 560001", "Check PIN 400001", "Check PIN 302001"],
    };
  }

  if (/\b(size|sizes|sizing|fit|fits|measure(?:ments?)?|xs|xl|chest|waist)\b/i.test(cleaned)) {
    return {
      text: "Streetwear tees, hoodies, and overshirts are cut relaxed and boxy. Gurkha trousers and poplin shirts run true to size. If you sit between sizes, size down for a sharper fit.",
      suggestions: ["Open AI Stylist?", "14-day exchange policy?"],
    };
  }

  if (/\b(pay(?:ment|ments)?|upi|gpay|phonepe|cod|cash on delivery|card|cards|checkout)\b/i.test(cleaned)) {
    return {
      text: "Checkout supports UPI, Card, and Cash on Delivery in preview mode—no real payment is charged. Free shipping applies automatically at ₹2,999 and above.",
      suggestions: ["Check PIN 400001", "Track KORA-2026-1001"],
    };
  }

  if (/\b(sale|discount|promo|coupon|offer|markdown|deal)\b/i.test(cleaned)) {
    return {
      text: "Seasonal markdowns of 18% off are live on select Men, Women, and Streetwear pieces. Filter by On Sale in the Shop page or ask the AI Stylist for deals.",
      suggestions: ["Check PIN 560001", "14-day exchange policy?"],
    };
  }

  if (/\b(cancel(?:lation)?|modify order|change address|edit order)\b/i.test(cleaned)) {
    return {
      text: "Orders can be adjusted or cancelled before dispatch (Pending or Packed status). Check your status anytime with your order code.",
      suggestions: ["Track KORA-2026-1001", "14-day exchange policy?"],
    };
  }

  if (/\b(fabric|material|linen|cotton|gsm|terry|poplin|twill|wash|care)\b/i.test(cleaned)) {
    return {
      text: "Every piece lists its exact fabric and GSM on its hang-tag—including 190 GSM flax linen, 240 GSM Supima jersey, and 320 GSM French terry. Machine wash cold, shade dry.",
      suggestions: ["Size guide?", "14-day exchange policy?"],
    };
  }

  if (/\b(track(?:ing)?|status|my order|where is my order)\b/i.test(cleaned)) {
    return {
      text: "Share your order code (for example, KORA-2026-1001) right here, or open My Orders from the Account menu to see every saved order.",
      suggestions: ["Track KORA-2026-1001", "Check PIN 560001"],
    };
  }

  if (/\b(login|sign\s?in|account|register|password|guest)\b/i.test(cleaned)) {
    return {
      text: "No account is required to browse, save to Wishlist, or complete Guest Checkout. Saved orders stay available in My Orders on this device.",
      suggestions: ["Track KORA-2026-1001", "Payment options?"],
    };
  }

  if (/^(hi|hello|hey|namaste|good\s(?:morning|afternoon|evening))\b/i.test(cleaned)) {
    return {
      text: "Hello — welcome to KORA Support. Ask about sizing, fabrics, 14-day exchanges, delivery for any 6-digit PIN, or share an order code to check status.",
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  if (/\b(human|agent|support|hours|contact|email|phone|whatsapp)\b/i.test(cleaned)) {
    return {
      text: "This automated 24-hour assistant handles delivery PIN checks, sizing, fabric care, exchanges, and order tracking instantly. For studio enquiries, reach care@korawear.in.",
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  return {
    text: "I can help with 6-digit PIN delivery windows, order codes (like KORA-2026-1001), sizing, fabric GSM, payments, or 14-day exchanges.",
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
