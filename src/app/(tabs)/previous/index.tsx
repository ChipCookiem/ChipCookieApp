import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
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

const ORDERS: Order[] = [
  {
    id: "1001",
    placedAt: "Feb 14, 2026 • 6:21 PM",
    items: [
      { name: "chocolate chip", qty: 2, price: 1.5 },
      { name: "double chocolate", qty: 1, price: 1.5 },
      { name: "peanut butter", qty: 1, price: 1.5 },
    ],
  },
  {
    id: "1002",
    placedAt: "Feb 9, 2026 • 2:05 PM",
    items: [
      { name: "oatmeal", qty: 2, price: 1.5 },
      { name: "double chocolate", qty: 2, price: 1.5 },
    ],
  },
  {
    id: "1003",
    placedAt: "Jan 28, 2026 • 8:40 PM",
    items: [
      { name: "peanut butter", qty: 1, price: 1.5 },
      { name: "chocolate chip", qty: 1, price: 1.5 },
      { name: "chocolate chip s'more", qty: 2, price: 1.5 },
    ],
  },
];

function getOrderTotal(order: Order) {
  return order.items.reduce((sum, it) => sum + it.qty * it.price, 0);
}

function getOrderItemCount(order: Order) {
  return order.items.reduce((sum, it) => sum + it.qty, 0);
}

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

// makes a stable id from the cookie name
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

export default function PreviousOrdersScreen() {
  const insets = useSafeAreaInsets();
  const { addItem, clearCart } = useCart();

  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [confirmVisible, setConfirmVisible] = React.useState(false);

  const openConfirm = (order: Order) => {
    setSelectedOrder(order);
    setConfirmVisible(true);
  };

  const confirmAddToCart = () => {
    if (!selectedOrder) return;

    clearCart();

    for (const it of selectedOrder.items) {
      const id = cookieId(it.name);
      for (let i = 0; i < it.qty; i++) {
        addItem({ id, name: it.name, price: it.price });
      }
    }

    setConfirmVisible(false);
    router.push("/order");
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.WHITE }}
      edges={["top", "left", "right"]}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 18,
          paddingBottom: 12,
        }}
      >
        <Text style={{ fontSize: 26, fontWeight: "800", color: COLORS.DARK }}>
          Previous Orders
        </Text>

        <Text
          style={{
            marginTop: 4,
            fontSize: 14,
            color: COLORS.DARK,
            opacity: 0.7,
          }}
        >
          Tap an order to add it to your cart.
        </Text>
      </View>

      {/* List */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: insets.bottom + 24,
          gap: 12,
        }}
      >
        {ORDERS.map((order) => {
          const total = getOrderTotal(order);
          const count = getOrderItemCount(order);

          return (
            <Pressable
              key={order.id}
              onPress={() => openConfirm(order)}
              style={({ pressed }) => ({
                backgroundColor: COLORS.BEIGE,
                borderRadius: 18,
                padding: 14,
                borderWidth: 1,
                borderColor: "rgba(0,0,0,0.06)",
                opacity: pressed ? 0.92 : 1,
              })}
            >
              {/* Top row */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: COLORS.WHITE,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 1,
                      borderColor: "rgba(0,0,0,0.06)",
                    }}
                  >
                    <Ionicons
                      name="time-outline"
                      size={20}
                      color={COLORS.BROWN}
                    />
                  </View>

                  <View>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "800",
                        color: COLORS.DARK,
                      }}
                    >
                      Order #{order.id}
                    </Text>

                    <Text
                      style={{
                        marginTop: 2,
                        fontSize: 13,
                        color: COLORS.DARK,
                        opacity: 0.7,
                      }}
                    >
                      {order.placedAt} • {count} item{count === 1 ? "" : "s"}
                    </Text>
                  </View>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={COLORS.DARK}
                />
              </View>

              {/* Divider */}
              <View
                style={{
                  height: 1,
                  backgroundColor: "rgba(0,0,0,0.08)",
                  marginVertical: 12,
                }}
              />

              {/* Bottom row */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 13, color: COLORS.DARK, opacity: 0.7 }}
                  >
                    Total
                  </Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "900",
                      color: COLORS.BROWN,
                    }}
                  >
                    {money(total)}
                  </Text>
                </View>

                <View style={{ flex: 1.4, alignItems: "flex-end" }}>
                  <Text
                    style={{ fontSize: 13, color: COLORS.DARK, opacity: 0.7 }}
                  >
                    Cookies
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      marginTop: 2,
                      fontSize: 14,
                      fontWeight: "700",
                      color: COLORS.DARK,
                    }}
                  >
                    {order.items
                      .map((it) => `${it.qty}× ${it.name}`)
                      .join(", ")}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        })}

        {ORDERS.length === 0 && (
          <View
            style={{
              backgroundColor: COLORS.BEIGE,
              borderRadius: 18,
              padding: 18,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{ fontSize: 16, fontWeight: "800", color: COLORS.DARK }}
            >
              No previous orders yet
            </Text>
            <Text
              style={{
                marginTop: 6,
                fontSize: 14,
                color: COLORS.DARK,
                opacity: 0.7,
                textAlign: "center",
              }}
            >
              Once you place an order, it’ll show up here.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Themed Confirm Modal */}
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

            {!!selectedOrder && (
              <View
                style={{
                  marginTop: 14,
                  backgroundColor: COLORS.BEIGE,
                  borderRadius: 14,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: "rgba(0,0,0,0.06)",
                }}
              >
                <Text style={{ fontWeight: "900", color: COLORS.DARK }}>
                  Order #{selectedOrder.id}
                </Text>
                <Text
                  style={{ marginTop: 4, color: COLORS.DARK, opacity: 0.75 }}
                >
                  {getOrderItemCount(selectedOrder)} item(s) •{" "}
                  {money(getOrderTotal(selectedOrder))}
                </Text>
              </View>
            )}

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
                onPress={confirmAddToCart}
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
    </SafeAreaView>
  );
}
