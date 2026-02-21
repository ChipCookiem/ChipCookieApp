import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useCart } from "../../../context/CartContext";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

type OrderItem = { name: string; qty: number; price: number };
type Order = {
  id: string;
  placedAt: string;
  items: OrderItem[];
};

// Still mock data for now
const ORDERS: Order[] = [
  {
    id: "1001",
    placedAt: "Feb 14, 2026 • 6:21 PM",
    items: [
      { name: "Chocolate Chip", qty: 2, price: 1.5 },
      { name: "Double Chocolate", qty: 1, price: 1.5 },
      { name: "Peanut Butter", qty: 1, price: 1.5 },
    ],
  },
  {
    id: "1002",
    placedAt: "Feb 9, 2026 • 2:05 PM",
    items: [
      { name: "Oatmeal", qty: 2, price: 1.5 },
      { name: "Cookies & Cream", qty: 2, price: 1.5 },
    ],
  },
  {
    id: "1003",
    placedAt: "Jan 28, 2026 • 8:40 PM",
    items: [
      { name: "Peanut Butter", qty: 1, price: 1.5 },
      { name: "Chocolate Chip", qty: 1, price: 1.5 },
    ],
  },
];

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function cookieId(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function PreviousOrderDetailsScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { addItem, clearCart } = useCart();

  const [confirmVisible, setConfirmVisible] = useState(false);

  const order = useMemo(() => ORDERS.find((o) => o.id === orderId), [orderId]);

  const total = useMemo(() => {
    if (!order) return 0;
    return order.items.reduce((sum, it) => sum + it.qty * it.price, 0);
  }, [order]);

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.WHITE, padding: 18 }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <Ionicons name="chevron-back" size={18} color={COLORS.DARK} />
          <Text style={{ color: COLORS.DARK, fontWeight: "800" }}>Back</Text>
        </Pressable>

        <View
          style={{
            backgroundColor: COLORS.BEIGE,
            borderRadius: 18,
            padding: 18,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "900", color: COLORS.DARK }}>
            Order not found
          </Text>
          <Text
            style={{
              marginTop: 6,
              fontSize: 14,
              color: COLORS.DARK,
              opacity: 0.7,
            }}
          >
            That order ID doesn’t exist in the current data.
          </Text>
        </View>
      </View>
    );
  }

  const confirmReorder = () => {
    // Replace current cart with this order
    clearCart();

    for (const it of order.items) {
      const id = cookieId(it.name);
      for (let i = 0; i < it.qty; i++) {
        addItem({ id, name: it.name, price: it.price });
      }
    }

    setConfirmVisible(false);
    router.push("/order");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.WHITE }}>
      {/* Top bar */}
      <View
        style={{ paddingTop: 18, paddingHorizontal: 18, paddingBottom: 12 }}
      >
        <Pressable
          onPress={() => router.back()}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <Ionicons name="chevron-back" size={18} color={COLORS.DARK} />
          <Text style={{ color: COLORS.DARK, fontWeight: "800" }}>
            Previous
          </Text>
        </Pressable>

        <Text style={{ fontSize: 24, fontWeight: "900", color: COLORS.DARK }}>
          Order #{order.id}
        </Text>
        <Text
          style={{
            marginTop: 4,
            fontSize: 14,
            color: COLORS.DARK,
            opacity: 0.7,
          }}
        >
          {order.placedAt}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
      >
        {/* Summary Card */}
        <View
          style={{
            backgroundColor: COLORS.BEIGE,
            borderRadius: 18,
            padding: 14,
            borderWidth: 1,
            borderColor: "rgba(0,0,0,0.06)",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{ fontSize: 16, fontWeight: "900", color: COLORS.DARK }}
            >
              Full Order
            </Text>
            <Text
              style={{ fontSize: 16, fontWeight: "900", color: COLORS.BROWN }}
            >
              {money(total)}
            </Text>
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: "rgba(0,0,0,0.08)",
              marginVertical: 12,
            }}
          />

          {order.items.map((it, idx) => {
            const lineTotal = it.qty * it.price;
            return (
              <View
                key={`${it.name}-${idx}`}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 10,
                  borderTopWidth: idx === 0 ? 0 : 1,
                  borderTopColor: "rgba(0,0,0,0.08)",
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "800",
                      color: COLORS.DARK,
                    }}
                  >
                    {it.name}
                  </Text>
                  <Text
                    style={{
                      marginTop: 2,
                      fontSize: 13,
                      color: COLORS.DARK,
                      opacity: 0.7,
                    }}
                  >
                    {it.qty} × {money(it.price)}
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "900",
                    color: COLORS.DARK,
                  }}
                >
                  {money(lineTotal)}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Order Again Button */}
        <Pressable
          onPress={() => setConfirmVisible(true)}
          style={({ pressed }) => ({
            marginTop: 14,
            backgroundColor: COLORS.BROWN,
            paddingVertical: 14,
            borderRadius: 18,
            alignItems: "center",
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <Text
            style={{ color: COLORS.WHITE, fontSize: 16, fontWeight: "900" }}
          >
            Order Again
          </Text>
        </Pressable>
      </ScrollView>

      {/* Themed Modal (replaces Alert) */}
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
              Add this full order to cart?
            </Text>

            <Text
              style={{
                marginTop: 8,
                fontSize: 14,
                color: COLORS.DARK,
                opacity: 0.75,
              }}
            >
              This will replace your current cart with all items from this
              previous order.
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
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={confirmReorder}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 14,
                  backgroundColor: COLORS.BROWN,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.WHITE, fontWeight: "900" }}>
                  Add to cart
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
