import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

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

export default function PreviousOrdersScreen() {
  const insets = useSafeAreaInsets();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["92%"], []);

  const openSheet = useCallback((order: Order) => {
    setSelectedOrder(order);
    requestAnimationFrame(() => {
      sheetRef.current?.present();
    });
  }, []);

  const closeSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleDismiss = useCallback(() => {
    setSelectedOrder(null);
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.28}
        pressBehavior="close"
      />
    ),
    [],
  );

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
          Tap an order to view full details.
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
              onPress={() => openSheet(order)}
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

      <BottomSheetModal
        ref={sheetRef}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        onDismiss={handleDismiss}
        handleIndicatorStyle={{ backgroundColor: "rgba(59,42,26,0.24)" }}
        backgroundStyle={{
          backgroundColor: COLORS.WHITE,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
      >
        {selectedOrder ? (
          <View
            style={{
              flex: 1,
              paddingHorizontal: 18,
              paddingBottom: Math.max(insets.bottom, 14),
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: "900", color: COLORS.DARK }}>
              Order #{selectedOrder.id}
            </Text>
            <Text
              style={{
                marginTop: 4,
                color: "rgba(59,42,26,0.72)",
                fontSize: 13,
                fontWeight: "600",
              }}
            >
              {selectedOrder.placedAt}
            </Text>

            <View
              style={{
                height: 1,
                backgroundColor: "rgba(0,0,0,0.08)",
                marginTop: 14,
                marginBottom: 10,
              }}
            />

            <BottomSheetScrollView
              contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
              showsVerticalScrollIndicator={false}
            >
              {selectedOrder.items.map((item) => (
                <View
                  key={`${selectedOrder.id}-${item.name}`}
                  style={{
                    backgroundColor: COLORS.BEIGE,
                    borderRadius: 14,
                    padding: 12,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontWeight: "800", fontSize: 15, color: COLORS.DARK }}>
                      {item.name}
                    </Text>
                    <Text
                      style={{
                        marginTop: 2,
                        color: "rgba(59,42,26,0.72)",
                        fontSize: 12,
                        fontWeight: "600",
                      }}
                    >
                      {item.qty} × {money(item.price)}
                    </Text>
                  </View>
                  <Text style={{ color: COLORS.BROWN, fontWeight: "900", fontSize: 16 }}>
                    {money(item.qty * item.price)}
                  </Text>
                </View>
              ))}
            </BottomSheetScrollView>

            <View
              style={{
                marginTop: 2,
                borderTopWidth: 1,
                borderTopColor: "rgba(0,0,0,0.08)",
                paddingTop: 12,
                gap: 6,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "rgba(59,42,26,0.72)", fontWeight: "700" }}>
                  Items
                </Text>
                <Text style={{ color: COLORS.DARK, fontWeight: "800" }}>
                  {getOrderItemCount(selectedOrder)}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.DARK, fontWeight: "900", fontSize: 16 }}>
                  Total
                </Text>
                <Text style={{ color: COLORS.BROWN, fontWeight: "900", fontSize: 20 }}>
                  {money(getOrderTotal(selectedOrder))}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={closeSheet}
              style={({ pressed }) => ({
                marginTop: 14,
                backgroundColor: COLORS.BROWN,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={{ color: COLORS.WHITE, fontWeight: "900", fontSize: 16 }}>
                Done
              </Text>
            </Pressable>
          </View>
        ) : (
          <View />
        )}
      </BottomSheetModal>
    </SafeAreaView>
  );
}
