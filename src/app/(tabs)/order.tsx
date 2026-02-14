import { CartItem, useCart } from "@/lib/cart";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FOOTER_HEIGHT = 96;

type MenuItemRow = {
  id: number;
  name: string;
  price: number | null;
  item_image_url: string | null;
  is_active: boolean | null;
};

export default function Order() {
  const router = useRouter();
  const { addItems, totalCount: cartCount } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItemRow[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadMenu = async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("id,name,price,item_image_url,is_active")
        .eq("is_active", true)
        .order("id", { ascending: true });

      if (!isMounted) {
        return;
      }

      if (error) {
        setErrorMessage("Unable to load menu items.");
        setMenuItems([]);
        setLoading(false);
        return;
      }

      setMenuItems(data ?? []);
      setErrorMessage(null);
      setLoading(false);
    };

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedItems = useMemo(
    () =>
      menuItems
        .filter((item) => (quantities[String(item.id)] ?? 0) > 0)
        .map((item) => ({
          ...item,
          quantity: quantities[String(item.id)],
        })),
    [menuItems, quantities]
  );

  const totalCount = useMemo(
    () => Object.values(quantities).reduce((sum, qty) => sum + qty, 0),
    [quantities]
  );

  const totalPrice = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + (item.price ?? 0) * item.quantity,
        0
      ),
    [selectedItems]
  );

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = async () => {
    if (totalCount === 0) {
      return;
    }

    const cartItems: CartItem[] = selectedItems.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      item_image_url: item.item_image_url,
      quantity: item.quantity,
    }));

    await addItems(cartItems);
    setQuantities({});
    Alert.alert("Added to cart", "Your items are in the cart.");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Order</Text>
          <Text style={styles.sub}>Select how many cookies you want.</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.cartButton,
            pressed && { opacity: 0.75 },
          ]}
          onPress={() => router.push("/cart")}
        >
          <Ionicons name="cart" size={20} color="#3B2A1A" />
          {cartCount > 0 ? (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {loading ? <Text style={styles.statusText}>Loading menu...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const qty = quantities[String(item.id)] ?? 0;
          return (
            <View style={styles.itemCard}>
              {item.item_image_url ? (
                <Image
                  source={{ uri: item.item_image_url }}
                  style={styles.itemImage}
                />
              ) : (
                <View style={styles.itemImagePlaceholder}>
                  <Text style={styles.placeholderText}>No Image</Text>
                </View>
              )}
              <View style={styles.itemInfo}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>
                    {item.price !== null ? formatCurrency(item.price) : "—"}
                  </Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.stepperButton,
                      pressed && { opacity: 0.75 },
                      qty === 0 && styles.stepperButtonDisabled,
                    ]}
                    onPress={() => updateQuantity(String(item.id), -1)}
                    disabled={qty === 0}
                  >
                    <Text style={styles.stepperText}>−</Text>
                  </Pressable>

                  <Text style={styles.quantity}>{qty}</Text>

                  <Pressable
                    style={({ pressed }) => [
                      styles.stepperButton,
                      pressed && { opacity: 0.75 },
                    ]}
                    onPress={() => updateQuantity(String(item.id), 1)}
                  >
                    <Text style={styles.stepperText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
        ListFooterComponent={<View style={{ height: FOOTER_HEIGHT + 24 }} />}
      />

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerValue}>
            {formatCurrency(totalPrice)}{" "}
            <Text style={styles.footerCount}>
              • {totalCount} {totalCount === 1 ? "cookie" : "cookies"}
            </Text>
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && { opacity: 0.85 },
            totalCount === 0 && styles.submitButtonDisabled,
          ]}
          onPress={handleAddToCart}
          disabled={totalCount === 0}
        >
          <Text style={styles.submitButtonText}>
            Add to Cart
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  sub: {
    marginTop: 6,
    color: "#5C4A3A",
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3E7D3",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#6B3F1D",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: FOOTER_HEIGHT + 32,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3E7D3",
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
  },
  itemImage: {
    width: 64,
    height: 64,
    borderRadius: 14,
    marginRight: 14,
  },
  itemImagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: "#FDF7EE",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E4D5C3",
  },
  itemInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  itemHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3B2A1A",
    marginBottom: 10,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6B3F1D",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#6B3F1D",
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: "#B8A690",
  },
  stepperText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 2,
  },
  quantity: {
    width: 36,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E4D5C3",
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerLabel: {
    fontSize: 12,
    color: "#5C4A3A",
    marginBottom: 2,
  },
  footerValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  footerCount: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B3F1D",
  },
  statusText: {
    paddingHorizontal: 18,
    color: "rgba(59,42,26,0.7)",
    marginBottom: 4,
  },
  placeholderText: {
    fontSize: 10,
    color: "rgba(59,42,26,0.6)",
    textAlign: "center",
  },
  submitButton: {
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  submitButtonDisabled: {
    backgroundColor: "#B8A690",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
});
