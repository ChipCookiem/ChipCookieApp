import { useCart } from "@/lib/cart";
import { supabase } from "@/lib/supabase";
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

const FOOTER_HEIGHT = 96;

export default function CartScreen() {
  const {
    items,
    totalCount,
    totalPrice,
    setItemQuantity,
    clear,
    refresh,
  } = useCart();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  const handlePlaceOrder = async () => {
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

    await clear();
    setSubmitting(false);
    Alert.alert("Order placed", "Your order has been submitted.");
  };

  const emptyState = (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySubtitle}>Add items from the Order screen.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Cart</Text>
        <Text style={styles.sub}>Review and confirm your order.</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={emptyState}
        ListHeaderComponent={
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items</Text>
              <Text style={styles.summaryValue}>{totalCount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totalPrice)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Estimated Total</Text>
              <Text style={styles.summaryTotalValue}>
                {formatCurrency(totalPrice)}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const qty = item.quantity;
          const unitPrice = item.price ?? 0;
          const lineTotal = unitPrice * qty;
          return (
            <View style={styles.itemRow}>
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
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {qty} × {formatCurrency(unitPrice)}
                </Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.lineTotal}>
                  {formatCurrency(lineTotal)}
                </Text>
                <View style={styles.stepper}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.stepperButton,
                      pressed && { opacity: 0.75 },
                      qty === 0 && styles.stepperButtonDisabled,
                    ]}
                    onPress={() => setItemQuantity(item.id, qty - 1)}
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
                    onPress={() => setItemQuantity(item.id, qty + 1)}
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
        <View style={styles.footerRow}>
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
          onPress={handlePlaceOrder}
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
  summaryCard: {
    backgroundColor: "#F3E7D3",
    borderRadius: 20,
    padding: 16,
    marginTop: 6,
    marginBottom: 14,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#3B2A1A",
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  summaryLabel: {
    color: "#5C4A3A",
  },
  summaryValue: {
    color: "#3B2A1A",
    fontWeight: "700",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "rgba(107,63,29,0.2)",
    marginVertical: 8,
  },
  summaryTotalLabel: {
    color: "#3B2A1A",
    fontWeight: "800",
  },
  summaryTotalValue: {
    color: "#3B2A1A",
    fontWeight: "900",
    fontSize: 16,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#EFE2D0",
  },
  itemImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
  },
  itemImagePlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
    backgroundColor: "#FDF7EE",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E4D5C3",
  },
  placeholderText: {
    fontSize: 10,
    color: "rgba(59,42,26,0.6)",
    textAlign: "center",
  },
  itemInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  itemMeta: {
    marginTop: 4,
    fontSize: 12,
    color: "rgba(59,42,26,0.65)",
  },
  itemRight: {
    alignItems: "flex-end",
    marginLeft: 10,
  },
  lineTotal: {
    fontSize: 14,
    fontWeight: "800",
    color: "#6B3F1D",
    marginBottom: 8,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#6B3F1D",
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
    color: "#3B2A1A",
  },
  emptyState: {
    marginTop: 40,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  emptySubtitle: {
    marginTop: 6,
    color: "#5C4A3A",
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
    gap: 10,
  },
  footerRow: {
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
    paddingVertical: 14,
    alignItems: "center",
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
