import { getSessionSafe, supabase } from "../../lib/supabase";
import React, { useEffect, useState } from "react";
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
import SchedulePicker from "../../components/UserPickupScheduler";
import { useCart } from "../../context/CartContext";
import { isPickupTimeAvailable } from "../../utils/scheduleService";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function OrderScreen() {
  const { items, totalCount, totalPrice, setItemQuantity, clearCart, refresh } =
    useCart();
  const [submitting, setSubmitting] = useState(false);
  const [pickupAt, setPickupAt] = useState<Date | null>(null);
  const taxRate = 0.06;
  const taxes = totalPrice * taxRate;
  const grandTotal = totalPrice + taxes;

  useEffect(() => {
    refresh();
  }, [refresh]);

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  const handlePlaceOrder = async () => {
    if (totalCount === 0 || submitting) {
      return;
    }
    if (!pickupAt) {
      Alert.alert(
        "Pickup time required",
        "Please select a pickup date and time.",
      );
      return;
    }

    const available = await isPickupTimeAvailable(pickupAt);
    if (!available) {
      Alert.alert(
        "Time unavailable",
        "That pickup time is no longer available. Please choose another.",
      );
      return;
    }

    setSubmitting(true);

    const { data: sessionData, error: sessionError } =
      await getSessionSafe();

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
        pickup_at: pickupAt.toISOString(),
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.warn("Order insert failed", orderError);
      setSubmitting(false);
      Alert.alert(
        "Order failed",
        orderError?.message ?? "Could not create the order."
      );
      return;
    }

    const orderItemsPayload = items.map((item) => ({
      order_id: order.id,
      menu_item_id: item.id,
      quantity: item.quantity,
      unit_price: item.price ?? 0,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsPayload);

    if (itemsError) {
      console.warn("Order items insert failed", itemsError);
      setSubmitting(false);
      Alert.alert(
        "Order failed",
        itemsError.message ?? "Could not add order items."
      );
      return;
    }

    await clearCart();
    setSubmitting(false);
    Alert.alert("Order placed", "Your order has been submitted.");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.header}>Your Cart</Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>Cart is empty. Add cookies from Menu.</Text>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.row}>
                {item.item_image_url ? (
                  <Image source={{ uri: item.item_image_url }} style={styles.image} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.placeholderText}>No Image</Text>
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>
                    {formatCurrency(item.price ?? 0)} x {item.quantity}
                  </Text>
                </View>

                <View style={styles.controls}>
                  <Pressable
                    style={styles.circleBtn}
                    onPress={() => setItemQuantity(item.id, item.quantity - 1)}
                  >
                    <Text style={styles.circleBtnText}>-</Text>
                  </Pressable>

                  <Pressable
                    style={styles.circleBtn}
                    onPress={() => setItemQuantity(item.id, item.quantity + 1)}
                  >
                    <Text style={styles.circleBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 14 }}
          />

          <SchedulePicker
            value={pickupAt}
            onChange={setPickupAt}
            title="Pickup date & time"
          />

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totalPrice)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Taxes (6%)</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(taxes)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(grandTotal)}
              </Text>
            </View>
            <Text style={styles.summaryCount}>
              {totalCount} {totalCount === 1 ? "item" : "items"}
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.checkoutBtn,
                pressed && { opacity: 0.85 },
                (totalCount === 0 || submitting || !pickupAt) &&
                  styles.checkoutBtnDisabled,
              ]}
              onPress={handlePlaceOrder}
              disabled={totalCount === 0 || submitting || !pickupAt}
            >
              <Text style={styles.checkoutText}>
                {submitting ? "Submitting..." : "Place Order"}
              </Text>
            </Pressable>
          </View>
        </>
      )}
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

  empty: {
    marginTop: 12,
    color: "rgba(59,42,26,0.75)",
    fontSize: 14,
  },

  row: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },

  image: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: COLORS.WHITE,
  },
  imagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#FDF7EE",
    borderWidth: 1,
    borderColor: "#E4D5C3",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 10,
    color: "rgba(59,42,26,0.6)",
    fontWeight: "700",
  },

  name: { fontSize: 16, fontWeight: "900", color: COLORS.DARK },
  price: { marginTop: 4, fontSize: 13, color: "rgba(59,42,26,0.75)" },

  controls: { flexDirection: "row", gap: 10 },

  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.BROWN,
    alignItems: "center",
    justifyContent: "center",
  },

  circleBtnText: { color: "#fff", fontWeight: "900", fontSize: 18 },

  summary: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 18,
    padding: 14,
    marginTop: 10,
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  summaryLabel: { color: COLORS.DARK, fontWeight: "700" },
  summaryValue: { color: COLORS.DARK, fontWeight: "800" },
  summaryCount: { color: "rgba(59,42,26,0.75)" },
  totalLabel: { color: COLORS.DARK, fontWeight: "900", fontSize: 16 },
  totalValue: { color: COLORS.DARK, fontWeight: "900", fontSize: 16 },

  checkoutBtn: {
    marginTop: 12,
    backgroundColor: COLORS.BROWN,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  checkoutBtnDisabled: {
    backgroundColor: "#B8A690",
  },
  checkoutText: { color: "#fff", fontWeight: "900", fontSize: 16 },
});
