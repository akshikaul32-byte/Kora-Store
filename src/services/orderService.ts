import { createSeedOrders } from "@/data/seedOrders";
import { hasStorageKey, readStorage, writeStorage } from "@/lib/storage";
import type { Order, OrderStatus, PaymentMethod, ShippingAddress, DeliveryEstimate, OrderItem } from "@/types/store";

const ORDERS_KEY = "kora:v1:orders";
const STORAGE_VERSION = 1;

function isOrderArray(value: unknown): value is Order[] {
  return Array.isArray(value) && value.every((o) => o && typeof o === "object" && "orderCode" in o);
}

export function loadOrders(): Order[] {
  if (!hasStorageKey(ORDERS_KEY)) {
    const seeded = createSeedOrders();
    writeStorage(ORDERS_KEY, STORAGE_VERSION, seeded);
    return seeded;
  }
  return readStorage<Order[]>(ORDERS_KEY, STORAGE_VERSION, [], isOrderArray);
}

export function saveOrders(orders: Order[]): void {
  writeStorage(ORDERS_KEY, STORAGE_VERSION, orders);
}

export function resetDemoOrders(): Order[] {
  const seeded = createSeedOrders();
  writeStorage(ORDERS_KEY, STORAGE_VERSION, seeded);
  return seeded;
}

export function generateOrderCode(existing: Order[]): string {
  const nums = existing
    .map((o) => Number(o.orderCode.split("-").pop()))
    .filter((n) => Number.isFinite(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1001;
  return `KORA-2026-${next}`;
}

export interface CreateOrderInput {
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  deliveryEstimate: DeliveryEstimate;
  paymentMethod: PaymentMethod;
}

export function buildNewOrder(existing: Order[], input: CreateOrderInput): Order {
  const now = new Date().toISOString();
  const orderCode = generateOrderCode(existing);
  const subtotal = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = input.deliveryEstimate.shippingFee;

  return {
    id: `ord-${Date.now()}`,
    orderCode,
    createdAt: now,
    updatedAt: now,
    status: "Pending",
    paymentMethod: input.paymentMethod,
    paymentRef: input.paymentMethod === "cod" ? undefined : `PRV-${orderCode.slice(-4)}`,
    items: input.items,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    shippingAddress: input.shippingAddress,
    deliveryEstimate: input.deliveryEstimate,
    isSeeded: false,
  };
}

export function updateOrderStatusInList(
  orders: Order[],
  orderId: string,
  status: OrderStatus,
): Order[] {
  const now = new Date().toISOString();
  return orders.map((order) =>
    order.id === orderId ? { ...order, status, updatedAt: now } : order,
  );
}

export const ORDERS_STORAGE_KEY = ORDERS_KEY;
