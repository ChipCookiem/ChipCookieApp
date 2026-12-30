import { isMissingCustomerNameColumn, orderCustomerName } from "@/lib/customerProfile";
import { formatOrderStatus, showOnAdminOrders } from "@/lib/orderRules";
import { supabase } from "@/lib/supabase";
import { sendOrderStatusNotification } from "@/lib/notifications";
import OrderStatusBar from "@/src/components/OrderStatusBar";
import { Fragment, useEffect, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectList } from 'react-native-dropdown-select-list'
import { Stack } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

type OrderItemRow = {
  quantity: number;
  unit_price: number | null;
  menu_items?: { name: string | null } | Array<{ name: string | null }> | null;
};

export type OrderRow = {
  id: number;
  user_id: string;
  status: string | null;
  notes?: string | null;
  created_at: string;
  order_number?: string | null;
  customer_name?: string | null;
  order_items?: OrderItemRow[] | null;
  users_view: { email: string; raw_user_meta_data?: Record<string, unknown> | null };
  pickup_at: string;
};

const ORDER_SELECT_WITH_NAME =
  "id,user_id,status,notes,created_at,pickup_at,order_number,customer_name,order_items ( quantity, unit_price, menu_items ( name ) ), users_view(email, raw_user_meta_data)";
const ORDER_SELECT_WITHOUT_NAME =
  "id,user_id,status,notes,created_at,pickup_at,order_number,order_items ( quantity, unit_price, menu_items ( name ) ), users_view(email)";

const filterOptions = [
  {key: 0, value:'No Filter'},
  {key: 1, value:'Pending'},
  {key: 2, value:'Cancelled'},
  {key: 3, value:'Approved'},
  {key: 4, value:'Making'},
  {key: 5, value:'Completed'},
];

const sortOptions = [
  {key: 0, value:'Newest Orders First'},
  {key: 1, value:'Largest Orders First'},
  {key: 2, value:'Smallest Orders First'},
];

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

const determineStatusColor = (order: OrderRow) => {
  const status = (order.status ?? "pending").toLowerCase();
  if (status === "rejected" || status === "cancelled" || status === "canceled") return "#E10600";
  if (status === "approved") return "#2F7A44";
  if (status === "making") return "#C47A1A";
  if (status === "completed") return "#4C6FAE";
  return "#6B3F1D";
};
const formatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'America/New_York', 
});

export default function OrdersScreen() {
  const [initialOrders, setInitialOrders] = useState<OrderRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [search, setSearch] = useState<string>("");
  const [showSearchBar, setShowSearchBar] = useState<boolean>(false);
  const searchProgress = useSharedValue(0);

  useEffect(() => {
    let mounted = true;

    const loadOrders = async () => {
      let { data, error } = await supabase
        .from("orders")
        .select(ORDER_SELECT_WITH_NAME)
        .order("created_at", { ascending: false });

      if (error && isMissingCustomerNameColumn(error)) {
        const fallback = await supabase
          .from("orders")
          .select(ORDER_SELECT_WITHOUT_NAME)
          .order("created_at", { ascending: false });
        data = fallback.data as typeof data;
        error = fallback.error;
      }

      if (!mounted) return;

      if (error) {
        setErrorMessage("Unable to load orders.");
        setOrders([]);
        setInitialOrders([]);
        setLoading(false);
        console.log(error);
        
        return;
      }

      const visible = (((data as unknown) as OrderRow[]) ?? []).filter((order) =>
        showOnAdminOrders(order.status),
      );
      setOrders(visible);
      setInitialOrders(visible);
      setErrorMessage(null);
      setLoading(false);
    };

    void loadOrders();
    const timer = setInterval(() => {
      void loadOrders();
    }, 15000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const changeOrderStatus = async (orderToUpdate: OrderRow, newStatus: string) => {
    //update the order row
    let { data, error } = await supabase.from("orders")
    .update({status: newStatus})
    .eq("id", orderToUpdate.id)
    .select(ORDER_SELECT_WITH_NAME) //returns updated row

    if (error && isMissingCustomerNameColumn(error)) {
      const fallback = await supabase.from("orders")
        .update({status: newStatus})
        .eq("id", orderToUpdate.id)
        .select(ORDER_SELECT_WITHOUT_NAME);
      data = fallback.data as typeof data;
      error = fallback.error;
    } 

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (!data?.[0]) {
      Alert.alert("Error", "Order status updated, but the order could not be reloaded.");
      return;
    }
    
    //integrate updated row with old data
    const updated = data[0] as unknown as OrderRow;
    if (!showOnAdminOrders(updated.status)) {
      setOrders((prev) => prev.filter((order) => order.id !== orderToUpdate.id));
      setInitialOrders((prev) =>
        prev.filter((order) => order.id !== orderToUpdate.id),
      );
    } else {
      const newOrders = orders.map(order => order.id === orderToUpdate.id ? updated : order);
      setOrders(newOrders);
      setInitialOrders((prev) =>
        prev.map((order) => (order.id === orderToUpdate.id ? updated : order)),
      );
    }

    const { attempted, sent } = await sendOrderStatusNotification({
      userId: orderToUpdate.user_id,
      email: orderToUpdate.users_view?.email ?? null,
      orderId: orderToUpdate.id,
      newStatus,
      notes: orderToUpdate.notes ?? null,
      orderNumber: orderToUpdate.order_number ?? orderToUpdate.id,
    });
    if (attempted > 0 && sent === 0) {
      Alert.alert(
        "Status updated",
        "Order status changed, but notification could not be delivered.",
      );
    }
  }

  const handleSearch = (searchText: string) => {
    const nextSearch = searchText.toLowerCase();
    setSearch(nextSearch);
    if (!nextSearch) {
      setOrders(initialOrders);
      return;
    }

    const searchedOrders: OrderRow[] = [];
    
    for (const order of initialOrders) {
      const email = order.users_view?.email ?? "";
      if (
        email.toLowerCase().includes(nextSearch) ||
        orderCustomerName(order).toLowerCase().includes(nextSearch)
      ) {
        searchedOrders.push(order);
        continue;
      }
      for (const item of order.order_items ?? []) {
        const menu = item.menu_items;
        const name = Array.isArray(menu) ? menu[0]?.name : menu?.name;
        if (name?.toLowerCase().includes(nextSearch) ?? false) {
          searchedOrders.push(order);
          break;
        }
      }
    }

    setOrders(searchedOrders);
  }

  const compareOrderQuantities = (a: OrderRow, b: OrderRow) => {
    let aItems = 0;
    let bItems = 0;

    a.order_items?.forEach(items => aItems += items.quantity);
    b.order_items?.forEach(items => bItems += items.quantity);

    return bItems - aItems;
  }

  const handleSort = (sort: string) => {
    switch (sort) {
      case "Newest Orders First":
        setOrders(initialOrders);
        return;
    case "Largest Orders First":      
      const sortedOrders = [...initialOrders].sort(compareOrderQuantities);
      setOrders(sortedOrders);
      return;
    case "Smallest Orders First":
      const sortedOrdersReversed = [...initialOrders].sort(compareOrderQuantities).reverse();
      setOrders(sortedOrdersReversed);
      return;
    }
  }

  const handleFilter = (filter: string) => {
    if (filter === "No Filter") {
      setOrders(initialOrders);
      return;
    }
    const filteredOrders = initialOrders.filter(order => order.status === filter.toLowerCase());
    setOrders(filteredOrders);
  }

  const toggleSearchBar = () => {
    const next = showSearchBar ? 0 : 1;

  searchProgress.value = withTiming(next, {
    duration: 300,
  });

    setShowSearchBar(!showSearchBar);
    };

  const animatedStyle = useAnimatedStyle(() => {
  return {
    transform: [
      {
        translateY: -100 + searchProgress.value * 100,
      },
    ],
  };
  });

  const emptyState = (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No orders yet</Text>
      <Text style={styles.emptySubtitle}>
        New customer orders will show up here.
      </Text>
    </View>
  );

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <Stack.Screen options={{
        headerLeft: () => (
          <Pressable onPress={toggleSearchBar}>
            <MaterialCommunityIcons name="magnify" size={24} style={{marginLeft: 10}}/>
          </Pressable>
        )
      }}/>

      <Animated.View style={animatedStyle}>
      <TextInput
        onChangeText={text => handleSearch(text)}
        value={search}
        placeholder="Search by order items or email"
        placeholderTextColor={"#7A6A5A"}
        autoCorrect={true}
        style={styles.input}
        testID="search-bar"
      />
      <View style={styles.topBar}>
        <SelectList 
          setSelected={(val: string) => handleSort(val)}
          data={sortOptions}
          save="value"
          search={false}
          placeholder="Sort"
          boxStyles={styles.dropdown}
          dropdownStyles={styles.dropdown}
          defaultOption={sortOptions[0]}
        />
        <SelectList 
          setSelected={(val: string) => handleFilter(val)}
          data={filterOptions}
          save="value"
          search={false}
          placeholder="Filter"
          boxStyles={styles.dropdown}
          dropdownStyles={styles.dropdown}
          defaultOption={filterOptions[0]}
        />
      </View>

      {/* end top bar */}

      
      {loading ? <Text style={styles.statusText}>Loading orders...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        testID="orders-list"
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading && !errorMessage ? emptyState : null}
        ListHeaderComponent={<Text style={styles.sub}>Newest orders appear first. Tap Paid after the payment note matches the order number. The customer will see the order as accepted.</Text>}
        renderItem={({ item }) => {
          const orderItems = item.order_items ?? [];
          const totalItems = orderItems.reduce(
            (sum, row) => sum + row.quantity,
            0
          );
          const totalPrice = orderItems.reduce(
            (sum, row) => sum + (row.unit_price ?? 0) * row.quantity,
            0
          );
          
          const created = new Date(item.created_at);
          const pickup = new Date(item.pickup_at);
          const displayNumber = item.order_number ?? item.id;

          return (
            <View style={styles.card} testID={`order-${item.id}-card`}>
                <View style={styles.cardHeader}>
                  <Text style={styles.orderId}>Order #{displayNumber}</Text>
                  <View style={
                    //determine pill styling based on order status being cancelled
                    [styles.statusPill, {backgroundColor: determineStatusColor(item)}]
                    }>
                    <Text style={styles.statusTextPill} testID={`order-${item.id}-status`}>{formatOrderStatus(item.status)}</Text>
                  </View>
                </View>

                {!!orderCustomerName(item) && (
                  <Text style={styles.orderMeta}>Name: {orderCustomerName(item)}</Text>
                )}
                <Text style={styles.orderMeta}>Email: {item.users_view?.email ?? "Unknown"}</Text>
                <Text style={styles.orderMeta}>Created on: {formatter.format(created)}</Text>
                <Text style={styles.orderMeta}>Pickup on: {formatter.format(pickup)}</Text>
                <Text style={styles.orderMeta}>
                  {totalItems} {totalItems === 1 ? "item" : "items"} •{" "}
                  {formatCurrency(totalPrice)}
                </Text>

                {orderItems.length > 0 ? (
                  <View style={styles.itemsBlock}>
                    {orderItems.map((row, index) => {
                      const menu = row.menu_items;
                      const name =
                        (Array.isArray(menu) ? menu[0]?.name : menu?.name) ??
                        "Item";
                      return (
                        <Fragment key={`${item.id}-${index}`}>
                          <View style={styles.itemRow}>
                            <Text style={styles.itemName}>{name}</Text>
                            <Text style={styles.itemQty}>x{row.quantity}</Text>
                          </View>
                        </Fragment>
                      );
                    })}
                  </View>
                ) : (
                  <Text style={styles.emptyItemsText}>No items found.</Text>
                )}
                <OrderStatusBar
                  status={item.status}
                  interactive
                  onAccept={() => void changeOrderStatus(item, "approved")}
                  onMaking={() => void changeOrderStatus(item, "making")}
                  onReady={() => void changeOrderStatus(item, "completed")}
                  onCancel={() => void changeOrderStatus(item, "cancelled")}
                />
            </View>
          );
        }}
      />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topBar: {
    flexDirection: "row",
  },
  input: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderWidth: 5,
    borderColor: "#F3E7D3",
    width: "100%",
    maxHeight: 50
  },
  dropdownContainer: {
    flexDirection: 'row', 
    backgroundColor: "#F3E7D3"
  },
  dropdown: {
    minWidth: "50%",
    borderWidth: 0,
    backgroundColor: "#F3E7D3",
    borderRadius: 0,
    minHeight: 50
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  sub: {
    padding: 6,
    marginHorizontal: 'auto',
    color: "#5C4A3A",
  },
  statusText: {
    paddingHorizontal: 18,
    color: "rgba(59,42,26,0.7)",
    marginBottom: 4,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 2,
  },
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 18,
    padding: 14,
    marginTop: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderId: {
    fontSize: 16,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  statusPill: {
    backgroundColor: "#6B3F1D",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTextPill: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  orderMeta: {
    marginTop: 6,
    color: "#5C4A3A",
  },
  itemsBlock: {
    marginTop: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  itemName: {
    color: "#3B2A1A",
    fontWeight: "600",
  },
  itemQty: {
    color: "#6B3F1D",
    fontWeight: "700",
  },
  emptyItemsText: {
    marginTop: 8,
    color: "rgba(59,42,26,0.65)",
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
});