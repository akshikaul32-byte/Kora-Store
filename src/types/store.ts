import type { ProductSize } from "./product";

export interface CartItem {
  productId: string;
  variantId: string;
  size: ProductSize;
  quantity: number;
}

export type OrderStatus = "Pending" | "Packed" | "Shipped" | "Delivered" | "Cancelled";
export type PaymentMethod = "upi" | "card" | "cod";

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  variantName: string;
  colorHex: string;
  size: ProductSize;
  quantity: number;
  unitPrice: number;
  image: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface DeliveryEstimate {
  pinCode: string;
  zone: "metro" | "tier2" | "tier3" | "remote";
  zoneLabel: string;
  minDays: number;
  maxDays: number;
  expectedDateText: string;
  codAvailable: boolean;
  shippingFee: number;
}

export interface Order {
  id: string;
  orderCode: string; // KORA-2026-1001
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddress;
  deliveryEstimate: DeliveryEstimate;
  isSeeded?: boolean;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface StylistPreferences {
  category: "all" | "men" | "women" | "streetwear";
  occasion: "any" | "everyday" | "office" | "evening" | "travel" | "weekend";
  budget: "any" | "affordable" | "mid" | "premium";
  onSaleOnly: boolean;
  query?: string;
}

export interface StylistRecommendation {
  productId: string;
  score: number;
  reasons: string[];
}
