import { MENU_ITEMS } from "@/data/menuItems";
import { supabase } from "@/lib/supabase";
import React, { useMemo, useState } from "react";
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

export default function Order() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedItems = useMemo(
    () =>
      MENU_ITEMS.filter((item) => (quantities[item.id] ?? 0) > 0).map(
        (item) => ({
          ...item,
          quantity: quantities[item.id],
        })
      ),
    [quantities]
  );

  const totalCount = useMemo(
    () => Object.values(quantities).reduce((sum, qty) => sum + qty, 0),
    [quantities]
  );

  const totalPrice = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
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

  const handleSubmitOrder = async () => {
    if (totalCount === 0 || submitting) {
      return;
    }

    setSubmitting(true);

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData.session?.user) {
      setSubmitting(false);
      Alert.alert("Sign in required", "Please sign in to place an order.");
      return;
    }

    const userId = sessionData.session.user.id;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        status: "pending",
        notes: null,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      setSubmitting(false);
      Alert.alert("Order failed", "Could not create the order.");
      return;
    }

    const orderItemsPayload = selectedItems.map((item) => {
      const menuItemId = Number(item.id);
      return {
        order_id: order.id,
        menu_item_id: Number.isNaN(menuItemId) ? item.id : menuItemId,
        quantity: item.quantity,
        unit_price: item.price,
      };
    });

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsPayload);

    if (itemsError) {
      setSubmitting(false);
      Alert.alert("Order failed", "Could not add order items.");
      return;
    }

    setQuantities({});
    setSubmitting(false);
    Alert.alert("Order placed", "Your order has been submitted.");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Order</Text>
        <Text style={styles.sub}>Select how many cookies you want.</Text>
      </View>

      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const qty = quantities[item.id] ?? 0;
          return (
            <View style={styles.itemCard}>
              <Image source={item.image} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>
                    {formatCurrency(item.price)}
                  </Text>
                </View>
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
                    <Text style={styles.stepperText}>−</Text>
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
            (totalCount === 0 || submitting) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmitOrder}
          disabled={totalCount === 0 || submitting}
        >
          <Text style={styles.submitButtonText}>
            {submitting ? "Submitting..." : "Place Order"}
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
