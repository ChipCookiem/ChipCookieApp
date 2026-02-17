import { router } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCart } from "../../context/CartContext";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function OrderScreen() {
  const { items, subtotal, addItem, removeItem } = useCart();

  const taxRate = 0.06;
  const taxes = subtotal * taxRate;
  const total = subtotal + taxes;

  return (
    <SafeAreaView style={styles.screen}>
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
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.checkoutText}>Checkout</Text>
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
