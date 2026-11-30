import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { formatPrice, parsePriceToNumber } from "./productStore";

// Pakistan-first: physical products are PKR / Cash on Delivery only.
// A cart line is identified by product + bundle tier, because the same
// product at Buy 1 vs Buy 2 pricing is a different unit price.
export interface CartItem {
  id: string;
  name: string;
  price: string;
  image: string;
  quantity: number;
  category: string;
  /** Bundle tier chosen on the product page: 1 = single, 2 / 3 = bundle. */
  bundle_tier?: 1 | 2 | 3;
  /** Per-unit price after the bundle discount (PKR). Overrides `price`. */
  unit_price_override?: number;
}

/** Effective per-unit price (PKR) for a cart line. */
export function cartItemUnitPrice(item: CartItem): number {
  if (item.unit_price_override !== undefined && item.unit_price_override !== null) {
    return item.unit_price_override;
  }
  return parsePriceToNumber(item.price);
}

export function cartItemKey(item: Pick<CartItem, "id" | "bundle_tier">): string {
  return `${item.id}::${item.bundle_tier ?? 1}`;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string, bundle_tier?: 1 | 2 | 3) => void;
  updateQuantity: (id: string, quantity: number, bundle_tier?: 1 | 2 | 3) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | null>(null);

const STORAGE_KEY = "genz-cart";

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];
    // Back-compat: lines saved before bundles existed default to tier 1.
    return parsed.map((i: any) => ({
      ...i,
      bundle_tier: (i.bundle_tier === 2 || i.bundle_tier === 3 ? i.bundle_tier : 1) as 1 | 2 | 3,
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item: Omit<CartItem, "quantity">) => {
    const tier = (item.bundle_tier ?? 1) as 1 | 2 | 3;
    setItems(prev => {
      // Same product + same bundle tier merges; a different tier is a
      // separate line so its bundle unit price is preserved.
      const existing = prev.find(i => i.id === item.id && (i.bundle_tier ?? 1) === tier);
      if (existing) {
        return prev.map(i =>
          i.id === item.id && (i.bundle_tier ?? 1) === tier
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [...prev, { ...item, bundle_tier: tier, quantity: 1 }];
    });
    setIsOpen(true);
  };

  const removeItem = (id: string, bundle_tier?: 1 | 2 | 3) => {
    setItems(prev =>
      bundle_tier === undefined
        ? prev.filter(i => i.id !== id)
        : prev.filter(i => !(i.id === id && (i.bundle_tier ?? 1) === bundle_tier)),
    );
  };

  const updateQuantity = (id: string, quantity: number, bundle_tier?: 1 | 2 | 3) => {
    if (quantity <= 0) {
      removeItem(id, bundle_tier);
    } else {
      setItems(prev =>
        prev.map(i =>
          i.id === id && (bundle_tier === undefined || (i.bundle_tier ?? 1) === bundle_tier)
            ? { ...i, quantity }
            : i,
        ),
      );
    }
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  // Subtotal uses the bundle unit price × quantity (PKR).
  const subtotal = items.reduce((sum, i) => sum + cartItemUnitPrice(i) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

// Re-exported so callers can format PKR consistently.
export { formatPrice };
