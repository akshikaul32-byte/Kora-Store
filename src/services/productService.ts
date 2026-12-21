import rawProducts from "@/data/products.json";
import type { Product, ProductCategory } from "@/types/product";

const CATALOG: Product[] = rawProducts as Product[];

export interface ProductQuery {
  category?: ProductCategory | "all";
  onSale?: boolean;
  newArrival?: boolean;
  trending?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
}

export function getAllProducts(): Product[] {
  return CATALOG;
}

export function getProductById(id: string): Product | undefined {
  return CATALOG.find((p) => p.id === id);
}

export function getRailProducts(): Product[] {
  return CATALOG.filter((p) => p.onRail);
}

export function queryProducts(query: ProductQuery): Product[] {
  let list = [...CATALOG];

  if (query.category && query.category !== "all") {
    list = list.filter((p) => p.category === query.category);
  }
  if (query.onSale) {
    list = list.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
  }
  if (query.newArrival) {
    list = list.filter((p) => Boolean(p.newArrival));
  }
  if (query.trending) {
    list = list.filter((p) => Boolean(p.trending));
  }
  if (typeof query.minPrice === "number") {
    list = list.filter((p) => p.price >= query.minPrice!);
  }
  if (typeof query.maxPrice === "number") {
    list = list.filter((p) => p.price <= query.maxPrice!);
  }
  if (query.search?.trim()) {
    const q = query.search.trim().toLowerCase();
    list = list.filter((p) => {
      const hay = [
        p.name,
        p.subtitle,
        p.category,
        p.fabric,
        p.sku,
        p.tags.join(" "),
        p.variants.map((v) => v.name).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  switch (query.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort((a, b) => Number(Boolean(b.newArrival)) - Number(Boolean(a.newArrival)));
      break;
    default:
      // Featured: rail pieces first, then catalog number order
      list.sort((a, b) => Number(a.number) - Number(b.number));
  }

  return list;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCat = CATALOG.filter((p) => p.category === product.category && p.id !== product.id);
  const crossCat = CATALOG.filter((p) => p.category !== product.category && p.id !== product.id);
  return [...sameCat, ...crossCat].slice(0, limit);
}

export function getPriceBounds(): { min: number; max: number } {
  const prices = CATALOG.map((p) => p.price);
  return {
    min: Math.floor(Math.min(...prices) / 100) * 100,
    max: Math.ceil(Math.max(...prices) / 100) * 100,
  };
}
