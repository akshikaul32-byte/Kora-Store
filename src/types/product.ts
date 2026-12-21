export type ProductCategory = "men" | "women" | "streetwear";
export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "28" | "30" | "32" | "34" | "36";

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  image?: string;
  backImage?: string;
}

export interface Product {
  id: string;
  number: string; // "01".."12" for signature hang-tag spec
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  price: number; // Integer INR
  originalPrice?: number;
  image: string;
  backImage?: string;
  fabric: string;
  gsm: string;
  fit: string;
  modelInfo: string;
  care: string[];
  occasions: string[];
  tags: string[];
  variants: ColorVariant[];
  sizes: ProductSize[];
  stock: number;
  trending?: boolean;
  newArrival?: boolean;
  onRail?: boolean;
}
