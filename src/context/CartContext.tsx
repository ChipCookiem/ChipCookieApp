import { getSessionSafe, supabase } from "@/lib/supabase";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  id: number;
  name: string;
  price: number | null;
  item_image_url: string | null;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  previousOrdersBadgeCount: number;
  addItems: (items: CartItem[]) => Promise<void>;
  setItemQuantity: (id: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
  notifyOrderPlaced: () => void;
  clearPreviousOrdersBadge: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [previousOrdersBadgeCount, setPreviousOrdersBadgeCount] = useState(0);

  const loadCart = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from("cart_items")
      .select(
        "menu_item_id, quantity, menu_items ( id, name, price, item_image_url )"
      )
      .eq("user_id", uid)
      .order("menu_item_id", { ascending: true });

    if (error) {
      return;
    }

    const nextItems =
      data?.map((row) => {
        const menuItem = Array.isArray(row.menu_items)
          ? row.menu_items[0]
          : row.menu_items;

        return {
          id: (menuItem as any)?.id ?? row.menu_item_id,
          name: (menuItem as any)?.name ?? "Item",
          price: (menuItem as any)?.price ?? 0,
          item_image_url: (menuItem as any)?.item_image_url ?? null,
          quantity: row.quantity,
        };
      }) ?? [];

    setItems(nextItems);
  }, []);

  useEffect(() => {
    let mounted = true;

    getSessionSafe().then(({ data }) => {
      if (!mounted) return;
      const uid = data.session?.user.id ?? null;
      setUserId(uid);
      if (uid) {
        loadCart(uid);
      } else {
        setItems([]);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const uid = session?.user.id ?? null;
        setUserId(uid);
        if (uid) {
          loadCart(uid);
        } else {
          setItems([]);
        }
      }
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadCart]);

  const addItems = async (newItems: CartItem[]) => {
    setItems((prev) => {
      const next = [...prev];
      newItems.forEach((incoming) => {
        const index = next.findIndex((item) => item.id === incoming.id);
        if (index === -1) {
          next.push({ ...incoming });
        } else {
          const existing = next[index];
          next[index] = {
            ...existing,
            quantity: existing.quantity + incoming.quantity,
            price: incoming.price ?? existing.price,
            name: incoming.name,
            item_image_url: incoming.item_image_url ?? existing.item_image_url,
          };
        }
      });
      return next.filter((item) => item.quantity > 0);
    });

    if (!userId) {
      return;
    }

    const payload = newItems.map((item) => ({
      user_id: userId,
      menu_item_id: item.id,
      quantity: item.quantity,
    }));

    await supabase
      .from("cart_items")
      .upsert(payload, { onConflict: "user_id,menu_item_id" });
  };

  const setItemQuantity = async (id: number, quantity: number) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, quantity } : item
      );
      return next.filter((item) => item.quantity > 0);
    });

    if (!userId) {
      return;
    }

    if (quantity <= 0) {
      await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", userId)
        .eq("menu_item_id", id);
      return;
    }

    await supabase
      .from("cart_items")
      .upsert(
        { user_id: userId, menu_item_id: id, quantity },
        { onConflict: "user_id,menu_item_id" }
      );
  };

  const clearCart = async () => {
    setItems([]);
    if (!userId) {
      return;
    }
    await supabase.from("cart_items").delete().eq("user_id", userId);
  };

  const refresh = async () => {
    if (!userId) {
      return;
    }
    await loadCart(userId);
  };

  const notifyOrderPlaced = () => {
    setPreviousOrdersBadgeCount((prev) => prev + 1);
  };

  const clearPreviousOrdersBadge = () => {
    setPreviousOrdersBadgeCount(0);
  };

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0),
    [items]
  );

  const value: CartContextType = {
    items,
    totalCount,
    totalPrice,
    previousOrdersBadgeCount,
    addItems,
    setItemQuantity,
    clearCart,
    refresh,
    notifyOrderPlaced,
    clearPreviousOrdersBadge,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
