import React, { createContext, useContext, useMemo, useState } from "react";

export type CartItem = {
  name: string;
  qty: number;
  price: number;
};

type CartContextValue = {
  items: CartItem[];
  setItems: (items: CartItem[]) => void;
  addItems: (items: CartItem[]) => void;
  clear: () => void;
  total: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItemsState] = useState<CartItem[]>([]);

  const setItems = (newItems: CartItem[]) => setItemsState(newItems);

  // Merge by cookie name (adds qty if already in cart)
  const addItems = (newItems: CartItem[]) => {
    setItemsState((prev) => {
      const map = new Map<string, CartItem>();

      for (const it of prev) map.set(it.name.toLowerCase(), { ...it });

      for (const it of newItems) {
        const key = it.name.toLowerCase();
        const existing = map.get(key);

        if (existing) {
          existing.qty += it.qty;
          existing.price = it.price; // keep consistent
          map.set(key, existing);
        } else {
          map.set(key, { ...it });
        }
      }

      return Array.from(map.values());
    });
  };

  const clear = () => setItemsState([]);

  const total = useMemo(
    () => items.reduce((sum, it) => sum + it.qty * it.price, 0),
    [items],
  );

  return (
    <CartContext.Provider value={{ items, setItems, addItems, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
