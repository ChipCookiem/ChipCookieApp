import { supabase } from "@/lib/supabase";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CartItem, useCart } from "../../../context/CartContext";
import { router } from "expo-router";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export type MenuItemRow = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
  item_image_url: string | undefined;
  is_active: boolean | null;
  nutrition_label_url: string | undefined;
  nutrition_data?: Record<string, string | number | null> | null;
};

export default function MenuScreen() {
  const { addItems } = useCart();
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadMenu = async () => {
      // Omit nutrition_data here so the menu works before/without that DB migration;
      // item detail / nutrition screens fetch it when needed.
      const { data, error } = await supabase
        .from("menu_items")
        .select("id,name,description,price,item_image_url,nutrition_label_url,is_active")
        .eq("is_active", true)
        .eq("is_deleted", false)
        .order("id", { ascending: true });

      if (!isMounted) {
        return;
      }

      if (error) {
        if (__DEV__) {
          console.warn("Menu load failed:", error.message);
        }
        setErrorMessage("Unable to load menu items.");
        setItems([]);
        setLoading(false);
        return;
      }

      setItems(data ?? []);
      setErrorMessage(null);
      setLoading(false);
    };

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  const updateQuantity = (id: number, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = async (item: MenuItemRow) => {
    const qty = quantities[item.id] ?? 0;
    if (qty === 0) {
      return;
    }

    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      price: item.price ?? 0,
      item_image_url: item.item_image_url ?? null,
      quantity: qty,
    };

    await addItems([cartItem]);
    setQuantities((prev) => {
      const { [item.id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'right', 'left']}>
      <Text style={styles.header}>Menu</Text>
      <TextInput
        onChangeText={text => setSearch(text.toLowerCase())}
        value={search}
        placeholder="Search by item name"
        placeholderTextColor={"#7A6A5A"}
        autoCorrect={true}
        style={styles.input}
      />

      {loading ? <Text style={styles.statusText}>Loading menu...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      <FlatList
        style={{ backgroundColor: COLORS.WHITE }}
        data={items.filter(item => item.name.toLowerCase().includes(search))}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const qty = quantities[item.id] ?? 0;
          return (
            <Pressable onPress={() => router.push({pathname: '/menu/itemDetails', params: {id: item.id}})}>
            <View style={styles.card}>
              {item.item_image_url ? (
                <Image source={{ uri: item.item_image_url }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderText}>No Image</Text>
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                {item.description ? (
                  <Text style={styles.desc}>{item.description}</Text>
                ) : null}

                <View style={styles.priceRow}>
                  <Text style={styles.price}>
                    {item.price !== null ? formatCurrency(item.price) : "—"}
                  </Text>
                </View>

                <View style={styles.controlsRow}>
                  <View style={styles.stepper}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.stepperButton,
                        pressed && { opacity: 0.75 },
                        qty === 0 && styles.stepperButtonDisabled,
                      ]}
                      onPress={() => updateQuantity(item.id, -1)}
                      disabled={qty === 0}
                    >
                      <Text style={styles.stepperText}>-</Text>
                    </Pressable>

                    <Text style={styles.quantity}>{qty}</Text>

                    <Pressable
                      style={({ pressed }) => [
                        styles.stepperButton,
                        pressed && { opacity: 0.75 },
                      ]}
                      onPress={() => updateQuantity(item.id, 1)}
                    >
                      <Text style={styles.stepperText}>+</Text>
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => handleAddToCart(item)}
                    style={({ pressed }) => [
                      styles.addBtn,
                      pressed && { opacity: 0.85 },
                      qty === 0 && styles.addBtnDisabled,
                    ]}
                    disabled={qty === 0}
                  >
                    <Text style={styles.addBtnText}>Add to cart</Text>
                  </Pressable>
                </View>
              </View>
            </View>
            </Pressable>
          );
        }}
        contentContainerStyle={{
          paddingBottom: 24,
          backgroundColor: COLORS.WHITE,
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.WHITE, padding: 18 },

  header: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.DARK,
    marginBottom: 14,
  },
  input: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderWidth: 2,
    width: "100%",
    maxHeight: 50,
    borderRadius: 15,
    borderColor: 'lightgray',
    marginBottom: 10
  },
  card: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },

  image: {
    width: 78,
    height: 78,
    borderRadius: 14,
    backgroundColor: "#fff",
  },
  imagePlaceholder: {
    width: 78,
    height: 78,
    borderRadius: 14,
    backgroundColor: "#FDF7EE",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E4D5C3",
  },
  placeholderText: {
    fontSize: 11,
    color: "rgba(59,42,26,0.6)",
    textAlign: "center",
  },

  name: { fontSize: 18, fontWeight: "900", color: COLORS.DARK },

  desc: {
    marginTop: 4,
    fontSize: 13,
    color: "rgba(59,42,26,0.75)",
    lineHeight: 18,
  },

  priceRow: {
    marginTop: 6,
  },
  price: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.BROWN,
  },

  controlsRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.BROWN,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: "#B8A690",
  },
  stepperText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  quantity: {
    width: 30,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.DARK,
  },

  addBtn: {
    backgroundColor: COLORS.BROWN,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  addBtnDisabled: {
    backgroundColor: "#B8A690",
  },
  addBtnText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },

  statusText: {
    marginBottom: 10,
    color: "rgba(59,42,26,0.7)",
  },
});
