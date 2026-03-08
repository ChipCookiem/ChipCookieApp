import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSessionSafe, supabase } from "@/lib/supabase";

type Order = {
  id: string | number | null;
  order_number?: string | number | null;
  created_at?: string | null;
  pickup_at?: string | null;
  status?: string | null;
  total?: number | null;
};

function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

function safeToString(v: unknown) {
  if (v === null || v === undefined) return "";
  return String(v);
}

function shortId(v: unknown) {
  const s = safeToString(v);
  if (!s) return "—";
  return s.length > 6 ? s.slice(-6).toUpperCase() : s.toUpperCase();
}

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number, created_at, pickup_at, status, total")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setOrders((data ?? []) as Order[]);
    } catch (e: any) {
      Alert.alert("Load failed", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      const { data } = await getSessionSafe();
    })();
  }, []);

  function renderOrder(item: Order) {
    const displayNumber =
      item.order_number !== null &&
      item.order_number !== undefined &&
      safeToString(item.order_number) !== ""
        ? safeToString(item.order_number)
        : shortId(item.id);

    return (
      <View style={styles.card}>
        <Text style={styles.orderNumber}>Order #{displayNumber}</Text>

        <Text style={styles.metaText}>
          Placed: {formatDateTime(item.created_at ?? null)}
        </Text>

        <Text style={styles.metaText}>
          Pickup: {formatDateTime(item.pickup_at)}
        </Text>

        <Text style={styles.metaText}>Status: {item.status ?? "—"}</Text>

        <Text style={styles.totalText}>
          {typeof item.total === "number" ? `$${item.total.toFixed(2)}` : "—"}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.screen}>
        <Text style={styles.header}>Orders</Text>
        <Text style={styles.headerSub}>Newest orders first</Text>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Live queue</Text>
          <Pressable onPress={load} disabled={loading}>
            <Text style={styles.linkText}>
              {loading ? "Loading…" : "Refresh"}
            </Text>
          </Pressable>
        </View>

        <FlatList
          data={orders}
          keyExtractor={(o, idx) => {
            const idStr = safeToString(o.id);
            return idStr ? idStr : `order-${idx}`;
          }}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => renderOrder(item)}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No orders yet.</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

/** ChipCookie Theme */
const theme = {
  bg: "#F7F2E8",
  card: "#FFFFFF",
  border: "#E3D7C7",
  brown: "#5B3A29",
  brownDark: "#3E2418",
  text: "#1B1B1B",
  textMuted: "#7A6E63",
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },

  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },

  header: {
    fontSize: 26,
    fontWeight: "800",
    color: theme.brownDark,
  },
  headerSub: {
    marginTop: -2,
    color: theme.textMuted,
    fontWeight: "600",
  },

  sectionHeaderRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: theme.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  linkText: {
    color: theme.brown,
    fontWeight: "900",
  },

  emptyText: {
    color: theme.textMuted,
    marginTop: 8,
  },

  card: {
    backgroundColor: theme.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 14,
    marginTop: 10,
    gap: 4,
  },

  orderNumber: {
    fontWeight: "900",
    fontSize: 16,
    color: theme.text,
  },

  metaText: {
    color: theme.textMuted,
    fontWeight: "700",
  },

  totalText: {
    marginTop: 6,
    fontWeight: "900",
    fontSize: 16,
    color: theme.brownDark,
  },
});
