import type { Product } from "@/types/product";
import type { StylistPreferences, StylistRecommendation } from "@/types/store";
import { formatINR, getDiscountPercent } from "./utils";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "our", "your",
  "into", "over", "under", "very", "clean", "wear", "piece", "items",
]);

const SYNONYMS: Record<string, string[]> = {
  cheap: ["affordable", "budget", "value"],
  budget: ["affordable", "value"],
  pocket: ["affordable"],
  luxe: ["premium", "investment"],
  luxury: ["premium", "investment"],
  deal: ["sale", "discount", "offer"],
  deals: ["sale", "discount", "offer"],
  discount: ["sale", "offer"],
  work: ["office", "formal", "tailored"],
  corporate: ["office", "tailored"],
  dinner: ["evening", "minimal"],
  party: ["evening"],
  college: ["everyday", "streetwear", "weekend"],
  casual: ["everyday", "weekend"],
  airport: ["travel", "comfortable"],
  summer: ["linen", "breathable", "poplin", "airy"],
  monsoon: ["water-repellent", "layer", "cargo", "overshirt"],
};

function tokenize(text: string): string[] {
  const base = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const expanded: string[] = [];
  for (const token of base) {
    if (token.length < 2 || STOPWORDS.has(token)) continue;
    expanded.push(token);
    const syns = SYNONYMS[token];
    if (syns) expanded.push(...syns);
  }
  return expanded;
}

function budgetScoreForPrice(
  price: number,
  budget: StylistPreferences["budget"],
): number {
  if (budget === "any") return 0.5;
  if (budget === "affordable") {
    if (price <= 2999) return 1.0;
    return Math.max(0, 1 - (price - 2999) / 2200);
  }
  if (budget === "mid") {
    if (price >= 3000 && price <= 4299) return 1.0;
    const dist = price < 3000 ? 3000 - price : price - 4299;
    return Math.max(0, 1 - dist / 1800);
  }
  // premium >= 4300
  if (price >= 4300) return 1.0;
  return Math.max(0, 1 - (4300 - price) / 2200);
}

function isInBudgetBand(price: number, budget: StylistPreferences["budget"]): boolean {
  if (budget === "any") return true;
  if (budget === "affordable") return price <= 2999;
  if (budget === "mid") return price >= 3000 && price <= 4299;
  return price >= 4300;
}

/**
 * Hybrid Content-Based Recommender:
 * Smoothed TF-IDF cosine similarity + structured budget band + discount + category/occasion facets.
 * Recalibrated to KORA's real INR catalog range (₹1,990–₹5,890).
 */
export function recommendProducts(
  products: Product[],
  rawPrefs: StylistPreferences,
  limit = 3,
): { items: StylistRecommendation[]; relaxedNotice?: string } {
  const queryLower = (rawPrefs.query ?? "").toLowerCase();

  // Extract gentle hints from free-text query only if user left chip on "any"
  const budget: StylistPreferences["budget"] =
    rawPrefs.budget !== "any"
      ? rawPrefs.budget
      : /\b(cheap|budget|affordable|under 3000|under 3k)\b/.test(queryLower)
        ? "affordable"
        : /\b(premium|luxury|luxe|investment)\b/.test(queryLower)
          ? "premium"
          : "any";

  const onSaleOnly =
    rawPrefs.onSaleOnly || /\b(sale|discount|deal|offer|markdown)\b/.test(queryLower);

  const queryParts = [
    rawPrefs.category !== "all" ? rawPrefs.category : "",
    rawPrefs.occasion !== "any" ? rawPrefs.occasion : "",
    rawPrefs.query ?? "",
  ].filter(Boolean);
  const queryTokens = tokenize(queryParts.join(" "));

  // Build weighted documents
  const docs = products.map((p) => {
    const weighted = [
      p.name, p.name, p.name,
      p.category, p.category,
      p.occasions.join(" "), p.occasions.join(" "),
      p.tags.join(" "), p.tags.join(" "),
      p.fabric,
      p.variants.map((v) => v.name).join(" "),
      p.subtitle,
      p.description,
    ].join(" ");
    return tokenize(weighted);
  });

  const allDocs = [...docs, queryTokens];
  const vocab = new Set(allDocs.flat());
  const idf = new Map<string, number>();
  vocab.forEach((term) => {
    const df = allDocs.filter((doc) => doc.includes(term)).length;
    idf.set(term, Math.log((allDocs.length + 1) / (df + 1)) + 1);
  });

  const vectorize = (tokens: string[]) => {
    const counts = new Map<string, number>();
    tokens.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    const vec = new Map<string, number>();
    const len = Math.max(tokens.length, 1);
    counts.forEach((count, term) => vec.set(term, (count / len) * (idf.get(term) ?? 0)));
    return vec;
  };

  const qVec = vectorize(queryTokens);
  const mag = (v: Map<string, number>) =>
    Math.sqrt([...v.values()].reduce((acc, n) => acc + n * n, 0));
  const qMag = mag(qVec);

  let pool = products;
  let relaxedNotice: string | undefined;

  if (onSaleOnly) {
    const saleItems = products.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
    if (saleItems.length > 0) {
      pool = saleItems;
    } else {
      relaxedNotice = "Showing closest matches across full-price pieces.";
    }
  }

  const scored = pool.map((product) => {
    const idx = products.indexOf(product);
    const pVec = vectorize(docs[idx] ?? []);
    let dot = 0;
    qVec.forEach((val, term) => {
      dot += val * (pVec.get(term) ?? 0);
    });
    const denom = qMag * mag(pVec);
    const textScore = queryTokens.length > 0 && denom > 0 ? dot / denom : 0;

    const categoryMatch =
      rawPrefs.category === "all" || product.category === rawPrefs.category ? 1 : 0;
    const occasionMatch =
      rawPrefs.occasion === "any" || product.occasions.includes(rawPrefs.occasion) ? 1 : 0;
    const facetScore = 0.55 * categoryMatch + 0.45 * occasionMatch;

    const budgetScore = budgetScoreForPrice(product.price, budget);
    const discountPct = getDiscountPercent(product.price, product.originalPrice);
    const discountScore = discountPct > 0 ? Math.min(1, Math.max(0.45, discountPct / 25)) : 0;
    const boost = product.trending ? 0.8 : product.newArrival ? 0.65 : 0.4;

    let raw = 0;
    if (queryTokens.length > 0) {
      raw =
        0.38 * textScore +
        0.30 * budgetScore +
        0.18 * facetScore +
        0.10 * (onSaleOnly ? discountScore : discountScore * 0.5) +
        0.04 * boost;
    } else {
      raw =
        0.48 * budgetScore +
        0.30 * facetScore +
        0.16 * (onSaleOnly ? discountScore : discountScore * 0.4) +
        0.06 * boost;
    }

    // Penalize out-of-band items when an explicit budget or category is selected
    if (rawPrefs.category !== "all" && product.category !== rawPrefs.category) {
      raw *= 0.45;
    }
    if (budget !== "any" && !isInBudgetBand(product.price, budget)) {
      raw *= 0.52;
    }

    const reasons: string[] = [];
    if (discountPct > 0) {
      reasons.push(`${discountPct}% off · ${formatINR(product.price)}`);
    } else if (budget === "affordable" && product.price <= 2999) {
      reasons.push(`Fits Affordable (${formatINR(product.price)})`);
    } else if (budget === "mid" && product.price >= 3000 && product.price <= 4299) {
      reasons.push(`Mid-range core (${formatINR(product.price)})`);
    } else if (budget === "premium" && product.price >= 4300) {
      reasons.push(`Studio flagship (${formatINR(product.price)})`);
    }

    if (rawPrefs.category !== "all" && product.category === rawPrefs.category) {
      const catLabel =
        product.category === "men"
          ? "Men"
          : product.category === "women"
            ? "Women"
            : "Streetwear";
      reasons.push(`${catLabel} edit`);
    }
    if (rawPrefs.occasion !== "any" && product.occasions.includes(rawPrefs.occasion)) {
      reasons.push(`Built for ${rawPrefs.occasion}`);
    } else if (reasons.length < 2) {
      reasons.push(`${product.gsm} ${product.fabric}`);
    }
    if (product.newArrival && reasons.length < 3) {
      reasons.push("New drop");
    }

    const score = Math.min(99, Math.max(24, Math.round(raw * 100)));
    return { productId: product.id, score, reasons: reasons.slice(0, 3), price: product.price, discountPct };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (onSaleOnly && b.discountPct !== a.discountPct) return b.discountPct - a.discountPct;
    if (budget === "affordable") return a.price - b.price;
    if (budget === "premium") return b.price - a.price;
    return a.productId.localeCompare(b.productId);
  });

  return {
    items: scored.slice(0, limit).map(({ productId, score, reasons }) => ({
      productId,
      score,
      reasons,
    })),
    relaxedNotice,
  };
}
