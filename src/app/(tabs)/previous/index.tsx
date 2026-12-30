import { adminEmails } from "@/lib/admin";
import { customerNameFromUser } from "@/lib/customerProfile";
import { formatOrderStatus, showOnClientOrders } from "@/lib/orderRules";
import { determinStatusColor } from "@/lib/orderStatusChanges";
import { getSessionSafe, supabase } from "@/lib/supabase";
import OrderStatusBar from "@/src/components/OrderStatusBar";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { NavigationContext } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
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


type OrderItem = {
  id: number;
  name: string;
  qty: number;
  price: number;
  item_image_url: string | null;
  is_active: boolean;
  is_deleted: boolean;
};
export type Order = {
  id: string;
  dbId: number;
  placedAt: string;
  items: OrderItem[];
  status: string;
  customerName: string;
};
type OrderItemRow = {
  order_id: string;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
};
type MenuItemRow = {
  id: number;
  name: string;
  item_image_url: string | null;
  is_active: boolean;
  is_deleted: boolean;
};

function formatPlacedAt(createdAt: string | null) {
  if (!createdAt) {
    return "Date unavailable";
  }

  const date = new Date(createdAt);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getOrderTotal(order: Order) {
  return order.items.reduce((sum, it) => sum + it.qty * it.price, 0);
}

function getOrderItemCount(order: Order) {
  return order.items.reduce((sum, it) => sum + it.qty, 0);
}

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

async function cancelOrder(selectedOrder: Order) {
  Alert.alert("Confirm", "Are you sure you'd like to cancel the order?", [
    {
      text: "Dismiss",
      style: "cancel"
    }, 
    {
      text: "Cancel Order",
      style: "destructive",
      onPress: async () => {
        const { data: sessionData } = await getSessionSafe();
        const userId = sessionData.session?.user?.id;
        if (!userId) {
          Alert.alert("Sign in required", "Please sign in to cancel an order.");
          return;
        }

        const {data, error} = await supabase.from("orders")
          .update({ status: "cancelled" })
          .eq("id", selectedOrder.dbId)
          .eq("user_id", userId)
          .eq("status", "pending")
          .select("id");

        if (error || !data?.length) {
          Alert.alert("Error", `An error occured when attempting to cancel the order. Please reach out to ${adminEmails[0]}.`);
          return;
        }

        Alert.alert("Order Cancelled", "Order cancelled successfully!");
      }
    }
  ])
}

export default function PreviousOrdersScreen() {

  const router = useRouter();
  const { openOrderId } = useLocalSearchParams<{ openOrderId?: string }>();
  const insets = useSafeAreaInsets();
  const { addItems, clearPreviousOrdersBadge } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [reordering, setReordering] = useState(false);
  const navigation = useContext(NavigationContext);
  const sheetRef = useRef<BottomSheetModal>(null);
  const autoOpenedOrderRef = useRef<string | null>(null);
  const snapPoints = useMemo(() => ["92%"], []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    const { data: sessionData, error: sessionError } =
      await getSessionSafe();

    if (sessionError || !sessionData.session?.user) {
      setOrders([]);
      setErrorMessage("Sign in to view your previous orders.");
      setLoading(false);
      return;
    }

    const userId = sessionData.session.user.id;
    const sessionName = customerNameFromUser(sessionData.session.user);

    const { data: ordersRows, error: ordersError } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId);

    if (ordersError) {
      setOrders([]);
      setErrorMessage("Unable to load previous orders right now.");
      setLoading(false);
      return;
    }

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
        },
        (payload) => loadOrders()
      )
      .subscribe()

    const orderIds = (ordersRows ?? []).map((row: any) => row.id);

    const { data: orderItemsRows, error: orderItemsError } = orderIds.length
      ? await supabase
          .from("order_items")
          .select("order_id,menu_item_id,quantity,unit_price")
          .in("order_id", orderIds)
      : { data: [], error: null };

    if (orderItemsError) {
      console.warn("Previous orders item fetch failed", orderItemsError);
    }

    const menuItemIds = Array.from(
      new Set(
        (orderItemsRows ?? [])
          .map((row: any) => row.menu_item_id)
          .filter((id: unknown) => id != null),
      ),
    );

    const { data: menuRows, error: menuError } = menuItemIds.length
      ? await supabase
          .from("menu_items")
          .select("id,name,item_image_url,is_active,is_deleted")
          .in("id", menuItemIds)
      : { data: [], error: null };

    if (menuError) {
      console.warn("Previous orders menu fetch failed", menuError);
    }

    const menuById = new Map(
      ((menuRows ?? []) as MenuItemRow[]).map((menu) => [menu.id, menu]),
    );

    const itemsByOrderId = new Map<string, OrderItem[]>();
    (orderItemsRows ?? []).forEach((itemRow: OrderItemRow) => {
      const menuItem = menuById.get(itemRow.menu_item_id);
      const nextItem: OrderItem = {
        id: itemRow.menu_item_id,
        name: menuItem?.name ?? "Cookie",
        qty: itemRow.quantity ?? 0,
        price: itemRow.unit_price ?? 0,
        item_image_url: menuItem?.item_image_url ?? null,
        is_active: menuItem?.is_active ?? false,
        is_deleted: menuItem?.is_deleted ?? true,
      };
      const existing = itemsByOrderId.get(itemRow.order_id) ?? [];
      existing.push(nextItem);
      itemsByOrderId.set(itemRow.order_id, existing);
    });

    const sortedOrdersRows = [...(ordersRows ?? [])].sort((a: any, b: any) => {
      const aTime = a?.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b?.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });

    const mappedOrders: Order[] = sortedOrdersRows.filter((orderRow: any) =>
      showOnClientOrders(orderRow.status, orderRow.created_at),
    ).map((orderRow: any) => ({
      id: String(orderRow.order_number ?? orderRow.id),
      dbId: Number(orderRow.id),
      placedAt: formatPlacedAt(orderRow.created_at ?? null),
      items: itemsByOrderId.get(orderRow.id) ?? [],
      status: orderRow.status ?? null,
      customerName:
        (typeof orderRow.customer_name === "string" && orderRow.customer_name.trim()) ||
        sessionName,
    }));

    setOrders(mappedOrders);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!active) return;
      clearPreviousOrdersBadge();
      void loadOrders();
    };
    refresh();
    if (!navigation) {
      return () => {
        active = false;
      };
    }
    const unsubscribe = navigation.addListener("focus", refresh);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigation, clearPreviousOrdersBadge, loadOrders]);

  const openSheet = useCallback((order: Order) => {
    setSelectedOrder(order);
    requestAnimationFrame(() => {
      sheetRef.current?.present();
    });
  }, []);

  useEffect(() => {
    if (!openOrderId) return;
    const normalizedId = String(openOrderId);
    if (autoOpenedOrderRef.current === normalizedId) return;

    const matched = orders.find((order) => String(order.id) === normalizedId);
    if (!matched) return;

    autoOpenedOrderRef.current = normalizedId;
    openSheet(matched);
  }, [openOrderId, openSheet, orders]);

  const closeSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleDismiss = useCallback(() => {
    setSelectedOrder(null);
    loadOrders();
  }, []);

  const handleAddPreviousOrderToCart = useCallback(async () => {
    if (!selectedOrder || reordering) {
      return;
    }

    setReordering(true);
    try {
      //check if previous order contains inactive or deleted items
      const filteredOrder = selectedOrder.items.filter(item => item.is_active && !item.is_deleted);
      console.log(filteredOrder);
      
      await addItems(
        filteredOrder.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          item_image_url: item.item_image_url,
          quantity: item.qty,
        }
      )));
      if (filteredOrder.length !== selectedOrder.items.length) 
        Alert.alert("Warning", "Only certain items from this order could be added to the cart as some are unavailable.");
      else 
        Alert.alert("Added to cart", "This previous order was added to your cart.");
      closeSheet();
    } catch (error) {
      console.warn("Add previous order to cart failed", error);
      Alert.alert("Could not add to cart", "Please try again in a moment.");
    } finally {
      setReordering(false);
    }
  }, [addItems, closeSheet, reordering, selectedOrder]);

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
        {loading ? (
          <Text style={{ color: "rgba(59,42,26,0.72)", fontSize: 14 }}>
            Loading your previous orders...
          </Text>
        ) : null}

        {errorMessage ? (
          <Text style={{ color: "rgba(59,42,26,0.72)", fontSize: 14 }}>
            {errorMessage}
          </Text>
        ) : null}

        {orders.map((order) => {
          const total = getOrderTotal(order);
          const count = getOrderItemCount(order);
          const previewImage =
            order.items.find((item) => item.item_image_url)?.item_image_url ?? null;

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
                      overflow: "hidden",
                    }}
                  >
                    {previewImage ? (
                      <Image
                        source={{ uri: previewImage }}
                        style={{ width: "100%", height: "100%" }}
                      />
                    ) : (
                      <Ionicons
                        name="time-outline"
                        size={20}
                        color={COLORS.BROWN}
                      />
                    )}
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
                      <Text style={{color: determinStatusColor(order)}}> ({formatOrderStatus(order.status)}) </Text>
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
                    {!!order.customerName && (
                      <Text
                        style={{
                          marginTop: 2,
                          fontSize: 13,
                          color: COLORS.DARK,
                          fontWeight: "700",
                        }}
                      >
                        Name: {order.customerName}
                      </Text>
                    )}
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
                      .map((it) => `${it.qty}x ${it.name}`)
                      .join(", ")}
                  </Text>
                </View>
              </View>
              <OrderStatusBar status={order.status} />
              { order.status === 'pending' &&
                  <Pressable style={{
                    marginLeft: 'auto', 
                    justifyContent: 'center',
                    backgroundColor: "#E10600",
                    borderRadius: 5,
                    padding: 7,
                    marginVertical: 7
                    }}
                    onPress={() => cancelOrder(order)}
                    >
                    <Text style={{color: 'white', fontWeight: '500'}}>Cancel Order</Text>
                  </Pressable>
                }
            </Pressable>
          );
        })}

        {!loading && !errorMessage && orders.length === 0 && (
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
              Once you place an order, it&apos;ll show up here.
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
            {/* Sheet Heading */}
            <View>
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
              {!!selectedOrder.customerName && (
                <Text
                  style={{
                    marginTop: 4,
                    color: COLORS.DARK,
                    fontSize: 14,
                    fontWeight: "700",
                  }}
                >
                  Name: {selectedOrder.customerName}
                </Text>
              )}
            </View>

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
                  <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                    <View
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        backgroundColor: COLORS.WHITE,
                        borderWidth: 1,
                        borderColor: "rgba(0,0,0,0.06)",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {item.item_image_url ? (
                        <Image
                          source={{ uri: item.item_image_url }}
                          style={{ width: "100%", height: "100%" }}
                        />
                      ) : (
                        <Ionicons name="image-outline" size={18} color={COLORS.BROWN} />
                      )}
                    </View>

                    <View style={{ flex: 1, paddingRight: 8, marginLeft: 10 }}>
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
              onPress={handleAddPreviousOrderToCart}
              disabled={reordering}
              style={({ pressed }) => ({
                marginTop: 14,
                backgroundColor: COLORS.BEIGE,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(107,63,29,0.24)",
                opacity: pressed || reordering ? 0.85 : 1,
              })}
            >
              <Text style={{ color: COLORS.BROWN, fontWeight: "900", fontSize: 16 }}>
                {reordering ? "Adding..." : "Add Previous Order to Cart"}
              </Text>
            </Pressable>


          {selectedOrder?.status==="completed"&&(
          <Pressable
              onPress={()=>{
                closeSheet();
                router.push({
                  pathname: "/(tabs)/write-review",
                  params: { orderId: selectedOrder?.id },
                });
              }}
              style={({ pressed }) => ({
                marginTop: 14,
                backgroundColor: COLORS.BEIGE,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(107,63,29,0.24)",
                opacity: pressed || reordering ? 0.85 : 1,
              })}
            >
              <Text style={{ color: COLORS.BROWN, fontWeight: "900", fontSize: 16 }}>
                Leave a Review
              </Text>
            </Pressable>
            )}


            <Pressable
              onPress={closeSheet}
              style={({ pressed }) => ({
                marginTop: 10,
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
