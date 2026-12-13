import { MAX_COOKIES } from "@/lib/orderRules";
import { getSessionSafe, supabase } from "@/lib/supabase";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  addItems: (items: CartItem[]) => Promise<boolean>;
  setItemQuantity: (id: number, quantity: number) => Promise<boolean>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
  notifyOrderPlaced: () => void;
  clearPreviousOrdersBadge: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

function mergeGuestIntoServerCart(
  serverItems: CartItem[],
  guestItems: CartItem[],
): CartItem[] {
  if (guestItems.length === 0) return serverItems;
  const byId = new Map<number, CartItem>();
  for (const row of serverItems) {
    byId.set(row.id, { ...row });
  }
  for (const g of guestItems) {
    const existing = byId.get(g.id);
    if (existing) {
      byId.set(g.id, {
        ...existing,
        quantity: existing.quantity + g.quantity,
        price: g.price ?? existing.price,
        name: g.name || existing.name,
        item_image_url: g.item_image_url ?? existing.item_image_url,
      });
    } else {
      byId.set(g.id, { ...g });
    }
  }
  return Array.from(byId.values()).filter((i) => i.quantity > 0);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [previousOrdersBadgeCount, setPreviousOrdersBadgeCount] = useState(0);

  const itemsRef = useRef<CartItem[]>([]);
  const userIdRef = useRef<string | null>(null);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const loadCart = useCallback(async (uid: string, guestItems: CartItem[] = []) => {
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

    const serverItems =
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

    const merged = mergeGuestIntoServerCart(serverItems, guestItems);

    if (guestItems.length > 0 && merged.length > 0) {
      const upsertPayload = merged.map((item) => ({
        user_id: uid,
        menu_item_id: item.id,
        quantity: item.quantity,
      }));
      const { error: upsertError } = await supabase
        .from("cart_items")
        .upsert(upsertPayload, { onConflict: "user_id,menu_item_id" });
      if (upsertError && __DEV__) {
        console.warn("Cart merge upsert failed:", upsertError.message);
      }
    }

    setItems(merged);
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
        const wasGuest = userIdRef.current === null;
        const guestSnapshot = wasGuest ? [...itemsRef.current] : [];

        setUserId(uid);
        if (uid) {
          void loadCart(uid, guestSnapshot);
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
    const adding = newItems.reduce((sum, item) => sum + item.quantity, 0);
    const current = itemsRef.current.reduce((sum, item) => sum + item.quantity, 0);
    if (current + adding > MAX_COOKIES) {
      return false;
    }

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
      return true;
    }

    const payload = newItems.map((item) => ({
      user_id: userId,
      menu_item_id: item.id,
      quantity: item.quantity,
    }));

    await supabase
      .from("cart_items")
      .upsert(payload, { onConflict: "user_id,menu_item_id" });
    return true;
  };

  const setItemQuantity = async (id: number, quantity: number) => {
    const currentItem = itemsRef.current.find((item) => item.id === id);
    const currentTotal = itemsRef.current.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    const nextTotal = currentTotal - (currentItem?.quantity ?? 0) + Math.max(quantity, 0);
    if (quantity > 0 && nextTotal > MAX_COOKIES) {
      return false;
    }

    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, quantity } : item
      );
      return next.filter((item) => item.quantity > 0);
    });

    if (!userId) {
      return true;
    }

    if (quantity <= 0) {
      await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", userId)
        .eq("menu_item_id", id);
      return true;
    }

    await supabase
      .from("cart_items")
      .upsert(
        { user_id: userId, menu_item_id: id, quantity },
        { onConflict: "user_id,menu_item_id" }
      );
    return true;
  };

  const clearCart = async () => {
    setItems([]);
    if (!userId) {
      return;
    }
    await supabase.from("cart_items").delete().eq("user_id", userId);
  };

  const refresh = useCallback(async () => {
    if (!userId) {
      return;
    }
    await loadCart(userId);
  }, [userId, loadCart]);

  const notifyOrderPlaced = () => {
    setPreviousOrdersBadgeCount((prev) => prev + 1);
  };

  const clearPreviousOrdersBadge = useCallback(() => {
    setPreviousOrdersBadgeCount(0);
  }, []);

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
