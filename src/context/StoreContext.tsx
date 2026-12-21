import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { readStorage, writeStorage } from "@/lib/storage";
import { getProductById } from "@/services/productService";
import { estimateDelivery, isValidIndianPin } from "@/lib/delivery";
import type { CartItem, DeliveryEstimate } from "@/types/store";
import type { Product, ProductSize } from "@/types/product";

const CART_KEY = "kora:v1:cart";
const WISHLIST_KEY = "kora:v1:wishlist";
const PIN_KEY = "kora:v1:pin";
const VERSION = 1;

export interface HydratedCartItem {
  product: Product;
  variantId: string;
  variantName: string;
  colorHex: string;
  image: string;
  size: ProductSize;
  quantity: number;
  lineTotal: number;
}

interface StoreContextType {
  cart: CartItem[];
  hydratedCart: HydratedCartItem[];
  wishlist: string[];
  pinCode: string;
  deliveryEstimate: DeliveryEstimate | null;
  totalItems: number;
  subtotal: number;
  addToCart: (productId: string, variantId: string, size: ProductSize, quantity?: number) => void;
  restoreCartItem: (item: CartItem) => void;
  removeFromCart: (productId: string, variantId: string, size: ProductSize) => CartItem | undefined;
  updateQuantity: (productId: string, variantId: string, size: ProductSize, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  setPinCode: (pin: string) => DeliveryEstimate | null;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_KEY, VERSION, [], (v): v is CartItem[] => Array.isArray(v)),
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_KEY, VERSION, [], (v): v is string[] => Array.isArray(v)),
  );
  const [pinCode, setPinCodeState] = useState<string>(() =>
    readStorage<string>(PIN_KEY, VERSION, "", (v): v is string => typeof v === "string"),
  );

  // Refs keep synchronous return values exact under React 18 StrictMode batching
  const cartRef = useRef<CartItem[]>(cart);
  const wishlistRef = useRef<string[]>(wishlist);
  cartRef.current = cart;
  wishlistRef.current = wishlist;

  useEffect(() => {
    writeStorage(CART_KEY, VERSION, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(WISHLIST_KEY, VERSION, wishlist);
  }, [wishlist]);

  useEffect(() => {
    if (pinCode) writeStorage(PIN_KEY, VERSION, pinCode);
  }, [pinCode]);

  const hydratedCart: HydratedCartItem[] = cart.flatMap((entry) => {
    const product = getProductById(entry.productId);
    if (!product) return [];
    const variant =
      product.variants.find((v) => v.id === entry.variantId) ?? product.variants[0];
    if (!variant) return [];
    return [
      {
        product,
        variantId: variant.id,
        variantName: variant.name,
        colorHex: variant.hex,
        image: variant.image ?? product.image,
        size: entry.size,
        quantity: entry.quantity,
        lineTotal: product.price * entry.quantity,
      },
    ];
  });

  const totalItems = hydratedCart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = hydratedCart.reduce((sum, item) => sum + item.lineTotal, 0);

  const deliveryEstimate = isValidIndianPin(pinCode)
    ? estimateDelivery(pinCode, subtotal)
    : null;

  const addToCart = useCallback(
    (productId: string, variantId: string, size: ProductSize, quantity = 1) => {
      const product = getProductById(productId);
      const maxStock = product?.stock ?? 10;
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.variantId === variantId && i.size === size,
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx
              ? { ...item, quantity: Math.min(maxStock, item.quantity + quantity) }
              : item,
          );
        }
        return [...prev, { productId, variantId, size, quantity: Math.min(maxStock, quantity) }];
      });
    },
    [],
  );

  const restoreCartItem = useCallback((item: CartItem) => {
    setCart((prev) => {
      const exists = prev.some(
        (i) =>
          i.productId === item.productId &&
          i.variantId === item.variantId &&
          i.size === item.size,
      );
      if (exists) return prev;
      return [item, ...prev];
    });
  }, []);

  const removeFromCart = useCallback(
    (productId: string, variantId: string, size: ProductSize): CartItem | undefined => {
      const removed = cartRef.current.find(
        (i) => i.productId === productId && i.variantId === variantId && i.size === size,
      );
      const next = cartRef.current.filter(
        (i) => !(i.productId === productId && i.variantId === variantId && i.size === size),
      );
      cartRef.current = next;
      setCart(next);
      return removed;
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, size: ProductSize, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) => !(i.productId === productId && i.variantId === variantId && i.size === size),
          ),
        );
        return;
      }
      const product = getProductById(productId);
      const maxStock = product?.stock ?? 10;
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variantId === variantId && i.size === size
            ? { ...i, quantity: Math.min(maxStock, quantity) }
            : i,
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string): boolean => {
    const exists = wishlistRef.current.includes(productId);
    const next = exists
      ? wishlistRef.current.filter((id) => id !== productId)
      : [productId, ...wishlistRef.current];
    wishlistRef.current = next;
    setWishlist(next);
    return !exists;
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  const setPinCode = useCallback(
    (pin: string): DeliveryEstimate | null => {
      const cleaned = pin.trim();
      setPinCodeState(cleaned);
      return estimateDelivery(cleaned, subtotal);
    },
    [subtotal],
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        hydratedCart,
        wishlist,
        pinCode,
        deliveryEstimate,
        totalItems,
        subtotal,
        addToCart,
        restoreCartItem,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        setPinCode,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
