import { supabase } from "@/lib/supabase";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { determinStatusColor } from "@/lib/orderStatusChanges";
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
  menu_items?: {
    name: string | null;
  } | null;
};

export type OrderRow = {
  id: number;
  status: string | null;
  created_at: string;
  order_items?: OrderItemRow[] | null;
  users_view: { email: string };
  pickup_at: string;
};

const filterOptions = [
  {key: 0, value:'No Filter'},
  {key: 1, value:'Pending'},
  {key: 2, value:'Cancelled'},
  {key: 3, value:'Approved'},
  {key: 4, value:'Completed'},
];

const sortOptions = [
  {key: 0, value:'Newest Orders First'},
  {key: 1, value:'Largest Orders First'},
  {key: 2, value:'Smallest Orders First'},
];

//format price to USD
const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

//formate date to day, month date, year. Example: Tuesday, March 31, 2026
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

    //fetch orders
    const loadOrders = async () => {
      const { data, error } = await supabase
        .from("orders")

        //join order_items and users table in one query
        .select(
          "id,user_id,status,created_at,pickup_at,order_items ( quantity, unit_price, menu_items ( name ) ), users_view(email).email AS email"
        )
        .order("created_at", { ascending: false });

      if (!mounted) return;

      if (error) {
        setErrorMessage("Unable to load orders.");
        setOrders([]);
        setInitialOrders([]);
        setLoading(false);
        console.log(error);
        
        return;
      }

      setOrders((data as OrderRow[]) ?? []);
      setInitialOrders((data as OrderRow[]) ?? []);
      setErrorMessage(null);
      setLoading(false);
    };

    loadOrders();

    return () => {
      mounted = false;
    };
  }, []);

  //display alert to change order status
  const handleChangeOrderStatus = (item: OrderRow) => {
    const pickup = new Date(item.pickup_at);
    Alert.alert("Change Status", `Order #${item.id}\nEmail: ${item.users_view.email}\nPickup at: ${formatter.format(pickup)}`, [
      {
        text: "Dismiss",
        style: 'cancel'
      },
      {
        text: "Reject Order",
        style: 'destructive',
        onPress: async () => changeOrderStatus(item, "rejected")
      },
      {
        text: "Approve Order",
        onPress: async () => changeOrderStatus(item, "approved")
      },
      {
        text: "Complete Order",
        onPress: async () => changeOrderStatus(item, "completed")
      }
    ]);
  }

  const changeOrderStatus = async (orderToUpdate: OrderRow, newStatus: string) => {
    //update the order row
    const { data, error } = await supabase.from("orders")
    .update({status: newStatus})
    .eq("id", orderToUpdate.id)
    .select(
      "id,status,created_at,order_items ( quantity, unit_price, menu_items ( name ) )"
    ) //returns updated row 

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }
    
    //integrate updated row with old data
    const newOrders = orders.map(order => order.id === orderToUpdate.id ? data[0] as unknown as OrderRow : order);
    setOrders(newOrders);
  }

  const handleSearch = (searchText: string) => {
    setSearch(searchText.toLowerCase());
    if (!search) {
      setOrders(initialOrders);
      return;
    }

    const searchedOrders: OrderRow[] = [];
    
    //returns orders with items that include the search text or emails the include the search text
    for (const order of initialOrders) {
      for (const item of order.order_items ?? []) {
        if (item.menu_items?.name?.toLowerCase().includes(search) || order.users_view.email.includes(search)) {
          searchedOrders.push(order);
          break;
        }
      }
    }

    setOrders(searchedOrders);
  }

  //compare orders based on total item quantity
  const compareOrderQuantities = (a: OrderRow, b: OrderRow) => {
    let aItems = 0;
    let bItems = 0;

    //sum the quantities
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

    //filter items to only those whose status equals the chosen status
    const filteredOrders = initialOrders.filter(order => order.status === filter.toLowerCase());
    setOrders(filteredOrders);
  }

  //show/hide the search bar through animations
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
      
      {/* search input */}
      <TextInput
        onChangeText={text => handleSearch(text)}
        value={search}
        placeholder="Search by order items or email"
        placeholderTextColor={"#7A6A5A"}
        autoCorrect={true}
        style={styles.input}
      />

    {/* sort and filter dropdowns */}
      <View style={styles.topBar}>

        {/* sort */}
        <SelectList 
          setSelected={(val: string) => handleSort(val)}
          data={sortOptions}
          save="value"
          search={false}
          placeholder="Sort"
          boxStyles={styles.dropdown}
          dropdownStyles={styles.dropdown}
          defaultOption={sortOptions.at(0)}
        />

        {/* filter */}
        <SelectList 
          setSelected={(val: string) => handleFilter(val)}
          data={filterOptions}
          save="value"
          search={false}
          placeholder="Filter"
          boxStyles={styles.dropdown}
          dropdownStyles={styles.dropdown}
          defaultOption={filterOptions.at(0)}
        />
      </View>

      {/* end top bar */}

      
      {/* error/loading handling */}
      {loading ? <Text style={styles.statusText}>Loading orders...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      {/* display orders */}
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading && !errorMessage ? emptyState : null}
        ListHeaderComponent={<Text style={styles.sub}>Newest orders appear first. Tap an order to change its status.</Text>}
        renderItem={({ item }) => {
          const orderItems = item.order_items ?? [];

          //get total amount of items in the order
          const totalItems = orderItems.reduce(
            (sum, row) => sum + row.quantity,
            0
          );

          //get total price based on items in the order
          const totalPrice = orderItems.reduce(
            (sum, row) => sum + (row.unit_price ?? 0) * row.quantity,
            0
          );
          
          const created = new Date(item.created_at);
          const pickup = new Date(item.pickup_at);

          return (
            <View style={styles.card}>
              <Pressable onPress={() => handleChangeOrderStatus(item)}>
                <View style={styles.cardHeader}>
                  <Text style={styles.orderId}>Order #{item.id}</Text>
                  <View style={
                    //determine pill styling based on order status
                    [styles.statusPill, {backgroundColor: determinStatusColor(item)}]
                    }>
                    <Text style={styles.statusTextPill}>{item.status ?? "pending"}</Text>
                  </View>
                </View>

                <Text style={styles.orderMeta}>Email: {item.users_view.email}</Text>
                <Text style={styles.orderMeta}>Created on: {formatter.format(created)}</Text>
                <Text style={styles.orderMeta}>Pickup on: {formatter.format(pickup)}</Text>
                <Text style={styles.orderMeta}>
                  {totalItems} {totalItems === 1 ? "item" : "items"} •{" "}
                  {formatCurrency(totalPrice)}
                </Text>

                {orderItems.length > 0 ? (
                  <View style={styles.itemsBlock}>
                    {orderItems.map((row, index) => {
                      const name = row.menu_items?.name ?? "Item";
                      return (
                        <View style={styles.itemRow} key={`${item.id}-${index}`}>
                          <Text style={styles.itemName}>{name}</Text>
                          <Text style={styles.itemQty}>x{row.quantity}</Text>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <Text style={styles.emptyItemsText}>No items found.</Text>
                )}
              </Pressable>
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