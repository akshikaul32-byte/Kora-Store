import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import {
  buildNewOrder,
  loadOrders,
  ORDERS_STORAGE_KEY,
  resetDemoOrders,
  saveOrders,
  updateOrderStatusInList,
  type CreateOrderInput,
} from "@/services/orderService";
import type { Order, OrderStatus } from "@/types/store";

interface OrderContextType {
  orders: Order[];
  placeOrder: (input: CreateOrderInput) => Order;
  updateStatus: (orderId: string, status: OrderStatus) => void;
  findOrderByCode: (code: string) => Order | undefined;
  resetOrders: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const ordersRef = useRef<Order[]>(orders);
  ordersRef.current = orders;

  // Cross-tab sync: updating status in /admin reflects live in /my-orders tab
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === ORDERS_STORAGE_KEY) {
        setOrders(loadOrders());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const placeOrder = useCallback((input: CreateOrderInput): Order => {
    const created = buildNewOrder(ordersRef.current, input);
    const next = [created, ...ordersRef.current];
    ordersRef.current = next;
    saveOrders(next);
    setOrders(next);
    return created;
  }, []);

  const updateStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => {
      const next = updateOrderStatusInList(prev, orderId, status);
      saveOrders(next);
      return next;
    });
  }, []);

  const findOrderByCode = useCallback(
    (code: string) => {
      const target = code.trim().toUpperCase();
      return orders.find((o) => o.orderCode.toUpperCase() === target);
    },
    [orders],
  );

  const resetOrders = useCallback(() => {
    setOrders(resetDemoOrders());
  }, []);

  return (
    <OrderContext.Provider value={{ orders, placeOrder, updateStatus, findOrderByCode, resetOrders }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrders must be used within OrderProvider");
  return ctx;
}
