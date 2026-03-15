import MenuItemCard from "@/src/components/menu-item-card";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MenuItem, useAdminContext } from "../../../context/adminContext";

export default function MenuEditor() {
  const [search, setSearch] = useState<string>("");
  const ctx = useAdminContext();
  if (!ctx) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Admin context not loaded.</Text>
      </View>
    );
  }
  const { items, setItems } = ctx;

  if (!items) {
    return (
      <View style={styles.card}>
        <Text style={styles.subtitle}>No menu items to display.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color="#7A6A5A" />
          <TextInput
            onChangeText={setSearch}
            value={search}
            placeholder="Search cookies"
            placeholderTextColor={"#7A6A5A"}
            autoCorrect={false}
            style={styles.input}
          />
        </View>
      </View>
      <FlatList
        data={items.filter((item: MenuItem) =>
          item.name.toLowerCase().includes(search.toLowerCase()),
        )}
        renderItem={({ item }) => (
          <View>
            <Pressable
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/admin/tabs/create-item",
                  params: { id: item.id },
                })
              }
            >
              <MenuItemCard
                name={item.name}
                src={item.item_image_url}
                id={item.id}
                nutritionLabel={item.nutrition_label_url}
              />
            </Pressable>
          </View>
        )}
        horizontal={false}
        numColumns={1}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  card: {
    alignItems: "center",
    paddingHorizontal: 10,
  },
  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 10,
  },
  input: {
    backgroundColor: "#ffffff",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    width: "100%",
    borderRadius: 14,
    fontSize: 15,
    color: "#3B2A1A",
  },
  topBar: {
    flexDirection: "row",
    paddingHorizontal: 14,
    marginTop: 8,
    marginBottom: 15,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F2E7",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    paddingHorizontal: 12,
    width: "100%",
  },
});
