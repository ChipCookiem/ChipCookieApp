import React from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCart } from "../../context/CartContext";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

type MenuItem = {
  id: string;
  name: string;
  description: string;
  image: any;
  price: number;
};

const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Chocolate Chip",
    description: "Classic buttery cookie packed with chocolate chips.",
    image: require("../../../assets/images/chocolatechip.png"),
    price: 1.5,
  },
];

export default function MenuScreen() {
  const { addItem } = useCart();

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.header}>Menu</Text>

      <FlatList
        style={{ backgroundColor: COLORS.WHITE }}
        data={MENU_ITEMS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={item.image} style={styles.image} />

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.desc}>{item.description}</Text>

              <Text style={styles.price}>${item.price.toFixed(2)}</Text>

              <Pressable
                onPress={() =>
                  addItem({ id: item.id, name: item.name, price: item.price })
                }
                style={({ pressed }) => [
                  styles.addBtn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.addBtnText}>Add to cart</Text>
              </Pressable>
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
    fontWeight: "800",
    color: COLORS.DARK,
  },

  addBtn: {
    marginTop: 10,
    backgroundColor: COLORS.BROWN,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignSelf: "flex-start",
  },

  addBtnText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
});
