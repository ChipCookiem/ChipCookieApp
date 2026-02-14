import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

type MenuItemRow = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
  item_image_url: string | null;
  is_active: boolean | null;
};

export default function MenuScreen() {
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadMenu = async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("id,name,description,price,item_image_url,is_active")
        .eq("is_active", true)
        .order("id", { ascending: true });

      if (!isMounted) {
        return;
      }

      if (error) {
        setErrorMessage("Unable to load menu items.");
        setItems([]);
        setLoading(false);
        return;
      }

      setItems(data ?? []);
      setErrorMessage(null);
      setLoading(false);
    };

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.header}>Menu</Text>

      {loading ? <Text style={styles.statusText}>Loading menu...</Text> : null}
      {errorMessage ? (
        <Text style={styles.statusText}>{errorMessage}</Text>
      ) : null}

      <FlatList
        style={{ backgroundColor: COLORS.WHITE }}
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.item_image_url ? (
              <Image source={{ uri: item.item_image_url }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              {item.description ? (
                <Text style={styles.desc}>{item.description}</Text>
              ) : null}
              {item.price !== null ? (
                <Text style={styles.price}>${item.price.toFixed(2)}</Text>
              ) : null}
            </View>
          </View>
        )}
        contentContainerStyle={{
          paddingBottom: 24,
          backgroundColor: COLORS.WHITE,
        }}
      />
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

  card: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },

  image: {
    width: 78,
    height: 78,
    borderRadius: 14,
    backgroundColor: "#fff",
  },

  name: { fontSize: 18, fontWeight: "900", color: COLORS.DARK },

  desc: {
    marginTop: 4,
    fontSize: 13,
    color: "rgba(59,42,26,0.75)",
    lineHeight: 18,
  },
  price: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.BROWN,
  },
  imagePlaceholder: {
    width: 78,
    height: 78,
    borderRadius: 14,
    backgroundColor: "#FDF7EE",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E4D5C3",
  },
  placeholderText: {
    fontSize: 11,
    color: "rgba(59,42,26,0.6)",
    textAlign: "center",
  },
  statusText: {
    marginBottom: 10,
    color: "rgba(59,42,26,0.7)",
  },
});
