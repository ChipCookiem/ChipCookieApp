import { supabase } from "@/lib/supabase";
import MenuItemCard from "@/src/components/menu-item-card";
import React, { useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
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
  const [search, setSearch] = useState("");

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
    
    if (!search) {
      setItems(data);
      return;
    }

    const filteredData = data.filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
    setItems(filteredData);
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
    <View style={styles.container}>
      <TextInput 
        onChangeText={setSearch} 
        value={search} 
        placeholder="Search"
        autoCorrect={true}
        style={styles.input}
      />
      <FlatList
        data={items}
        renderItem={({item}) => 
          <MenuItemCard name={item.name} src={item.item_image_url} />}
        horizontal={false}
        numColumns={2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white'
  },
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
  input: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
  },
});
