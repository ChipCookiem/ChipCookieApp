import { supabase } from "@/lib/supabase";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { determinStatusColor } from "@/lib/orderStatusChanges";
import { SelectList } from 'react-native-dropdown-select-list'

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

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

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

  useEffect(() => {
    let mounted = true;

    const loadOrders = async () => {
      const { data, error } = await supabase
        .from("orders")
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
    
    for (const order of initialOrders) {
      for (const item of order.order_items ?? []) {
        if (item.menu_items?.name?.toLowerCase().includes(search)) {
          searchedOrders.push(order);
          break;
        }
      }
    }

    setOrders(searchedOrders);
  }

  const handleFilter = (filter: string) => {
    if (filter === "No Filter") {
      setOrders(initialOrders);
      return;
    }
    const filteredOrders = initialOrders.filter(order => order.status === filter.toLowerCase());
    setOrders(filteredOrders);
  }

  const emptyState = (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No orders yet</Text>
      <Text style={styles.emptySubtitle}>
        New customer orders will show up here.
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <TextInput
          onChangeText={text => handleSearch(text)}
          value={search}
          placeholder="Search by order items"
          placeholderTextColor={"#7A6A5A"}
          autoCorrect={true}
          style={styles.input}
        />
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

      
      {loading ? <Text style={styles.statusText}>Loading orders...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading && !errorMessage ? emptyState : null}
        ListHeaderComponent={<Text style={styles.sub}>Newest orders appear first</Text>}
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

          return (
            <View style={styles.card}>
              <Pressable onPress={() => handleChangeOrderStatus(item)}>
                <View style={styles.cardHeader}>
                  <Text style={styles.orderId}>Order #{item.id}</Text>
                  <View style={
                    //determine pill styling based on order status being cancelled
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
    </View>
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
    width: "70%",
    maxHeight: 50
  },
  dropdownContainer: {
    flexDirection: 'row', 
    backgroundColor: "#F3E7D3"
  },
  dropdown: {
    minWidth: "30%",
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