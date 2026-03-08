import MenuItemCard from "@/src/components/menu-item-card";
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

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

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
        <TextInput
          onChangeText={setSearch}
          value={search}
          placeholder="Search"
          placeholderTextColor={"#7A6A5A"}
          autoCorrect={true}
          autoCapitalize="none"
          style={styles.input}
        />
      </View>
      <FlatList
        data={items.filter((item: MenuItem) =>
          item.name.toLowerCase().includes(search.trim().toLowerCase()),
        )}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/admin/edit-item",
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
        )}
        keyExtractor={(item) => String(item.id)}
        horizontal={false}
        numColumns={1}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  card: {
    alignItems: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.WHITE,
    padding: 12,
    borderWidth: 2,
    borderColor: "#D7C3A6",
    borderRadius: 12,
    width: "100%",
    color: COLORS.DARK,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
});
