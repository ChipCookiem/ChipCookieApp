import { getSessionSafe, supabase } from "@/lib/supabase";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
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
  // Cart context provides current basket values and mutation helpers.
  const {
    items,
    totalCount,
    totalPrice,
    setItemQuantity,
    clearCart,
    refresh,
    notifyOrderPlaced,
  } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [pickupAt, setPickupAt] = useState<Date | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);

  const taxRate = 0.06;
  const taxes = totalPrice * taxRate;
  const grandTotal = totalPrice + taxes;

  useEffect(() => {
    // Ensure cart data is current whenever this screen mounts.
    refresh();
  }, [refresh]);

  useEffect(() => {
    // Track auth state so checkout can require sign-in.
    let mounted = true;

    getSessionSafe().then(({ data }) => {
      if (!mounted) return;
      setIsAuthenticated(!!data.session?.user);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session?.user);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  const handleClearCart = () => {
    // Defensive check so users cannot clear while empty or during submit.
    if (totalCount === 0 || submitting) {
      return;
    }

    Alert.alert("Clear cart?", "This will remove all items from your cart.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear Cart",
        style: "destructive",
        onPress: () => {
          void clearCart();
        },
      },
    ]);
  };

  const handlePlaceOrder = async () => {
    // Guardrails before write operations: cart must have items and valid pickup time.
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

    const sessionResult = await getSessionSafe();
    const sessionUser = sessionResult.data.session?.user;

    // Backend writes require an authenticated user id.
    if (!sessionUser) {
      setSubmitting(false);
      Alert.alert("Sign in required", "Please sign in to place an order.");
      return;
    }

    const userId = sessionUser.id;
    const pushToken =
      typeof sessionUser.user_metadata?.expo_push_token === "string"
        ? sessionUser.user_metadata.expo_push_token
        : null;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        status: "pending",
        notes: pushToken ? `push_token:${pushToken}` : null,
        pickup_at: pickupAt.toISOString(),
      })
      .select("*")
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
    notifyOrderPlaced();
    setSubmitting(false);
    const orderNumber = String(order.order_number ?? order.id ?? "");
    setPlacedOrderNumber(orderNumber);
    setShowSuccessModal(true);
  };

  const handleCheckoutPress = () => {
    // Unauthenticated users are routed through a sign-in prompt modal first.
    if (!isAuthenticated) {
      setShowSignInModal(true);
      return;
    }

    void handlePlaceOrder();
  };

  return (
    <SafeAreaView style={styles.screen}>
      {/* Success modal shown after order + order_items are both saved. */}
      <Modal
        transparent
        visible={showSuccessModal}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Order received!</Text>
            <Text style={styles.successBody}>
              We got your order and our team is getting everything ready. Your
              order is officially in the oven!
            </Text>
            <View style={styles.orderBadge}>
              <Text style={styles.orderBadgeLabel}>Order #</Text>
              <Text style={styles.orderBadgeValue}>{placedOrderNumber}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.successButton,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.successButtonText}>Awesome!</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showSignInModal}
        animationType="fade"
        onRequestClose={() => setShowSignInModal(false)}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Sign in needed</Text>
            <Text style={styles.successBody}>
              You are almost there! Please sign in to place your order.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.successButton,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => {
                setShowSignInModal(false);
                router.push("/(tabs)/account");
              }}
            >
              <Text style={styles.successButtonText}>Go to Sign In</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.guestDismissBtn,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => setShowSignInModal(false)}
            >
              <Text style={styles.guestDismissText}>Not now</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Text style={styles.header}>Your Cart</Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>Cart is empty. Add cookies from Menu.</Text>
      ) : (
        <>
          {/* Cart lines with swipe-to-delete and quantity steppers. */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Swipeable
                overshootRight={false}
                rightThreshold={40}
                containerStyle={styles.swipeRow}
                renderRightActions={() => (
                  <Pressable
                    onPress={() => setItemQuantity(item.id, 0)}
                    style={({ pressed }) => [
                      styles.deleteAction,
                      pressed && { opacity: 0.9 },
                    ]}
                  >
                    <Text style={styles.deleteActionText}>Delete</Text>
                  </Pressable>
                )}
              >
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
              </Swipeable>
            )}
            contentContainerStyle={{ paddingBottom: 14 }}
          />

          {/* Shared schedule picker enforces date/slot availability constraints. */}
          <SchedulePicker
            value={pickupAt}
            onChange={setPickupAt}
            title="Pickup date & time"
            
          />

          {/* Price breakdown and checkout actions. */}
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
                styles.clearCartBtn,
                pressed && { opacity: 0.85 },
                (totalCount === 0 || submitting) && styles.clearCartBtnDisabled,
              ]}
              onPress={handleClearCart}
              disabled={totalCount === 0 || submitting}
            >
              <Text style={styles.clearCartText}>Clear Cart</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.checkoutBtn,
                pressed && { opacity: 0.85 },
                (totalCount === 0 ||
                  submitting ||
                  (isAuthenticated && !pickupAt)) &&
                  styles.checkoutBtnDisabled,
              ]}
              onPress={handleCheckoutPress}
              disabled={totalCount === 0 || submitting}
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
  },
  swipeRow: {
    marginBottom: 10,
  },
  deleteAction: {
    width: 96,
    borderRadius: 16,
    backgroundColor: "#CC4B37",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  deleteActionText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 14,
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

  clearCartBtn: {
    marginTop: 12,
    backgroundColor: COLORS.WHITE,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(107,63,29,0.25)",
  },
  clearCartBtnDisabled: {
    opacity: 0.6,
  },
  clearCartText: {
    color: COLORS.BROWN,
    fontWeight: "900",
    fontSize: 15,
  },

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

  successOverlay: {
    flex: 1,
    backgroundColor: "rgba(23,17,10,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  successCard: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: "rgba(107,63,29,0.2)",
  },
  successTitle: {
    color: COLORS.DARK,
    fontSize: 27,
    fontWeight: "900",
    textAlign: "center",
  },
  successBody: {
    marginTop: 10,
    color: "rgba(59,42,26,0.86)",
    textAlign: "center",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
  },
  orderBadge: {
    marginTop: 16,
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(107,63,29,0.25)",
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  orderBadgeLabel: {
    color: "rgba(59,42,26,0.65)",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  orderBadgeValue: {
    marginTop: 4,
    color: COLORS.BROWN,
    fontSize: 22,
    fontWeight: "900",
  },
  successButton: {
    marginTop: 18,
    backgroundColor: COLORS.BROWN,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  successButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: "900",
  },
  guestDismissBtn: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 8,
  },
  guestDismissText: {
    color: COLORS.BROWN,
    fontWeight: "800",
    fontSize: 15,
  },
});
