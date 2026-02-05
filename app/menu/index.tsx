import React from "react";
import {
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
type MenuItem = {
  id: string;
  name: string;
  image: string;
};
const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Chocolate Chip",
    image: "",
  },
  {
    id: "2",
    name: "Chocolate Chip S'more",
    image: "",
  },
  {
    id: "3",
    name: "Cookies & Cream",
    image: "",
  },
  {
    id: "4",
    name: "Cookies & Cream S'more",
    image: "",
  },
  {
    id: "5",
    name: "Peanut Butter",
    image: "",
  },
  {
    id: "6",
    name: "Oatmeal",
    image: "",
  },
  {
    id: "7",
    name: "Biscoff",
    image: "",
  },
  {
    id: "8",
    name: "Brookie",
    image: "",
  },
  {
    id: "9",
    name: "Double Chocolate",
    image: "",
  },
  {
    id: "10",
    name: "Brownie",
    image: "",
  },
];
export default function MenuScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Menu</Text>
        <Text style={styles.subTitle}>
          Tap an item (we’ll connect navigation later)
        </Text>
        <FlatList
          data={MENU_ITEMS}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => Alert.alert("Clicked", item.name)}
            >
              <Image source={item.image} style={styles.image} />
              <View style={styles.nameBox}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 10 },
  title: { fontSize: 30, fontWeight: "800", marginBottom: 4 },
  subTitle: { fontSize: 14, opacity: 0.7, marginBottom: 14 },
  list: { paddingBottom: 24 },
  row: { gap: 12, marginBottom: 12 },
  card: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  image: { width: "100%", height: 120 },
  nameBox: { padding: 12 },
  name: { fontSize: 16, fontWeight: "700" },
});
