import { describe, expect, it } from "vitest";
import rawProducts from "@/data/products.json";
import { recommendProducts } from "@/lib/stylistEngine";
import type { Product } from "@/types/product";

const products = rawProducts as Product[];

describe("hybrid stylistEngine", () => {
  it("separates affordable vs premium recommendations distinctly", () => {
    const affordable = recommendProducts(products, {
      category: "all",
      occasion: "any",
      budget: "affordable",
      onSaleOnly: false,
    });
    const premium = recommendProducts(products, {
      category: "all",
      occasion: "any",
      budget: "premium",
      onSaleOnly: false,
    });
    expect(affordable.items[0].productId).not.toBe(premium.items[0].productId);
    const topAff = products.find((p) => p.id === affordable.items[0].productId)!;
    const topPrem = products.find((p) => p.id === premium.items[0].productId)!;
    expect(topAff.price).toBeLessThanOrEqual(2999);
    expect(topPrem.price).toBeGreaterThanOrEqual(4300);
  });

  it("returns only discounted pieces when onSaleOnly is true", () => {
    const sale = recommendProducts(products, {
      category: "all",
      occasion: "any",
      budget: "any",
      onSaleOnly: true,
    });
    expect(sale.items.length).toBeGreaterThan(0);
    sale.items.forEach((rec) => {
      const p = products.find((x) => x.id === rec.productId)!;
      expect(p.originalPrice).toBeGreaterThan(p.price);
    });
  });

  it("includes human-readable reasons for every match", () => {
    const res = recommendProducts(products, {
      category: "women",
      occasion: "office",
      budget: "any",
      onSaleOnly: false,
      query: "linen",
    });
    expect(res.items[0].reasons.length).toBeGreaterThan(0);
  });
});
