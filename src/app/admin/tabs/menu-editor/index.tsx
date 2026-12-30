import MenuItemCard from "@/src/components/menu-item-card";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { MenuItem, useAdminContext } from "../../../../context/adminContext";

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
  const { items } = ctx;

  if (!items) {
    return (
      <View style={styles.container}>
        <Text style={styles.subtitle}>No menu items to display.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Menu Editor</Text>
        <Pressable
          onPress={() => router.push("/admin/tabs/menu-editor/create-item")}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Add menu item"
        >
          <MaterialCommunityIcons name="plus" size={28} color="#3B2A1A" />
        </Pressable>
      </View>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color="#7A6A5A" />
          <TextInput
            testID="search-bar"
            onChangeText={setSearch}
            value={search}
            placeholder="Search"
            placeholderTextColor={"#7A6A5A"}
            autoCorrect={false}
            style={styles.input}
          />
        </View>
      </View>
      <FlatList
        testID="items-list"
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={items.filter((item: MenuItem) =>
          item.name.toLowerCase().includes(search.toLowerCase()),
        )}
        renderItem={({ item }) => (
          <MenuItemCard
            name={item.name}
            src={item.item_image_url}
            id={item.id}
            nutritionLabel={item.nutrition_label_url}
            price={item.price}
            isActive={item.is_active}
            isSoldOut={item.is_sold_out === true}
          />
        )}
        keyExtractor={(item) => String(item.id)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 8,
    paddingRight: 4,
    fontSize: 15,
    color: "#3B2A1A",
  },
  topBar: {
    flexDirection: "row",
    paddingHorizontal: 14,
    marginTop: 8,
    marginBottom: 8,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    paddingHorizontal: 14,
    width: "100%",
    minHeight: 50,
  },
});
