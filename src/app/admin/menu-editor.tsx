import { supabase } from "@/lib/supabase";
import MenuItemCard from "@/src/components/menu-item-card";
import React, { useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type MenuItem = { 
  id: number, 
  name: string, 
  description: string, 
  is_active: boolean,
  created_at: string,
  updated_at: string,
  item_image_url: string,
  nutrition_label_url: string
};

export default function MenuEditor() {
  const [items, setItems] = useState<MenuItem[] | null>();

  async function loadMenuItems() {
    //fetch data from menu-items table
    const { data, error } = await supabase
      .from('menu_items')
      .select()
      
    //console.log(data);
    if (!data) {
      setItems(null);
      return;
    }
    setItems(data);
  }

  useEffect(() => {
    loadMenuItems();
  })

  if (!items) {
    return (
      <View style={styles.card}>
        <Text style={styles.subtitle}>No menu items to display.</Text>
      </View>
    );
  }

  return (
    <FlatList 
      contentContainerStyle={styles.itemsList}
      data={items}
      renderItem={({item}) => 
        <MenuItemCard name={item.name} src={item.item_image_url} />}
      horizontal={false}
      numColumns={2}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 10,
  },
  itemsList: {
    flex: 1,
    backgroundColor: 'white',
  }
});
