import React from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { supabase } from "../../../lib/supabase";
import { useCart } from "../../context/CartContext";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

function generateOrderNumber(date: Date = new Date()) {
  const yyyy = date.getFullYear().toString();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CC-${yyyy}${mm}${dd}-${rand}`;
}

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { items, subtotal, addItem, removeItem, clearCart } = useCart();

  const taxRate = 0.06;
  const taxes = subtotal * taxRate;
  const total = subtotal + taxes;

  const [confirmVisible, setConfirmVisible] = React.useState(false);
  const [orderNumber, setOrderNumber] = React.useState<string>("");

  const handleCheckout = async () => {
    if (items.length === 0) return;

    try {
      // 1) Get session/user
      const { data: sessionData, error: sessionErr } =
        await supabase.auth.getSession();
      if (sessionErr) throw sessionErr;

      const userId = sessionData.session?.user.id;
      if (!userId) {
        throw new Error("You must be logged in to checkout.");
      }

      // 2) Generate order number
      const newOrderNumber = generateOrderNumber();

      // 3) Insert order row
      const { data: orderRow, error: orderErr } = await supabase
        .from("orders")
        .insert({
          user_id: userId,
          order_number: newOrderNumber,
          status: "pending",
          subtotal,
          taxes,
          total,
        })
        .select("id")
        .single();
      setOrderNumber(newOrderNumber);

      if (orderErr) throw orderErr;
      if (!orderRow) throw new Error("Order insert did not return a row.");

      const orderItemsRows = items.map((it) => ({
        order_id: orderRow.id,
        menu_item_id: it.id, // or menu_item_slug if you renamed it
        name: it.name,
        quantity: it.qty, // ✅ DB expects "quantity"
        unit_price: it.price,
      }));
      const { error: itemsErr } = await supabase
        .from("order_items")
        .insert(orderItemsRows);

      if (itemsErr) throw itemsErr;

      setOrderNumber(orderRow.order_number);
      setConfirmVisible(true);
    } catch (e: any) {
      console.log("Checkout error:", e?.message ?? e);
      Alert.alert("Checkout failed", e?.message ?? "Unknown error");
    }
  };

  const confirmAndClear = () => {
    clearCart();
    setConfirmVisible(false);
  };

  return (
    <SafeAreaView
      style={[styles.screen, { paddingBottom: insets.bottom + 10 }]}
    >
      <Text style={styles.header}>Your Cart</Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>Cart is empty. Add cookies from Menu.</Text>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>
                    ${item.price.toFixed(2)} x {item.qty}
                  </Text>
                </View>

                <View style={styles.controls}>
                  <Pressable
                    style={styles.circleBtn}
                    onPress={() => removeItem(item.id)}
                  >
                    <Text style={styles.circleBtnText}>-</Text>
                  </Pressable>

                  <Pressable
                    style={styles.circleBtn}
                    onPress={() =>
                      addItem({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                      })
                    }
                  >
                    <Text style={styles.circleBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 14 }}
          />

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Taxes (6%)</Text>
              <Text style={styles.summaryValue}>${taxes.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.checkoutBtn,
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleCheckout}
            >
              <Text style={styles.checkoutText}>Checkout</Text>
            </Pressable>
          </View>
        </>
      )}

      {/* Order Confirmed Modal */}
      <Modal
        transparent
        visible={confirmVisible}
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <Pressable
          onPress={() => setConfirmVisible(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(59, 42, 26, 0.45)",
            justifyContent: "center",
            padding: 18,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: COLORS.WHITE,
              borderRadius: 20,
              padding: 18,
              borderWidth: 2,
              borderColor: COLORS.BEIGE,
            }}
          >
            <Text
              style={{ fontSize: 18, fontWeight: "900", color: COLORS.DARK }}
            >
              Order Confirmed 🎉
            </Text>

            <Text
              style={{
                marginTop: 8,
                fontSize: 14,
                color: COLORS.DARK,
                opacity: 0.8,
              }}
            >
              Your order number is:
            </Text>

            <Text
              style={{
                marginTop: 6,
                fontSize: 18,
                fontWeight: "900",
                color: COLORS.BROWN,
              }}
            >
              {orderNumber}
            </Text>

            <Text
              style={{
                marginTop: 10,
                fontSize: 13,
                color: COLORS.DARK,
                opacity: 0.75,
              }}
            >
              Use this number in the payment note/description so admin can match
              your payment.
            </Text>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
              <Pressable
                onPress={() => setConfirmVisible(false)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 14,
                  borderWidth: 2,
                  borderColor: COLORS.BEIGE,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.DARK, fontWeight: "900" }}>
                  Close
                </Text>
              </Pressable>

              <Pressable
                onPress={confirmAndClear}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 14,
                  backgroundColor: COLORS.BROWN,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.WHITE, fontWeight: "900" }}>
                  Done
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
    marginBottom: 10,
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
    marginBottom: 8,
  },

  summaryLabel: { color: COLORS.DARK, fontWeight: "700" },
  summaryValue: { color: COLORS.DARK, fontWeight: "800" },

  totalLabel: { color: COLORS.DARK, fontWeight: "900", fontSize: 16 },
  totalValue: { color: COLORS.DARK, fontWeight: "900", fontSize: 16 },

  checkoutBtn: {
    marginTop: 12,
    backgroundColor: COLORS.BROWN,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  checkoutText: { color: "#fff", fontWeight: "900", fontSize: 16 },
});
