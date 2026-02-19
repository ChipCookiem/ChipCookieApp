import { supabase } from "@/lib/supabase";
import MenuItemCard from "@/src/components/menu-item-card";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Dropdown } from 'react-native-element-dropdown';
import { useAdminContext } from "../../../components/adminContext";

const dropdownOptions = [
  {label: "Brownie", value: '1'},
  {label: "Cookie", value: '2'}
];

export default function MenuEditor() {
  const [search, setSearch] = useState("");
  const { items, setItems } = useAdminContext();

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

    const filteredData = data.filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
    setItems(filteredData);
  }

  useEffect(() => {
    loadMenuItems();
  }, [])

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
          autoCorrect={true}
          style={styles.input}
        />
        <Dropdown 
          labelField="label"
          valueField="value"
          data={dropdownOptions}
          onChange={() => {}}
          style={styles.dropdown}
        />
      </View>
      <FlatList
        data={items}
        renderItem={({item}) => 
          <Pressable style={styles.card} onPress={() => router.push({pathname: '/admin/edit-item', params: {id: item.id}})}>
            <MenuItemCard name={item.name} src={item.item_image_url} />
          </Pressable>
        }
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
    width: '50%',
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
    padding: 12,
    borderWidth: 5,
    borderColor: "#D7C3A6",
    width: '80%'
  },
  topBar: {
    flexDirection: 'row',
  },
  dropdown: {
    width: '20%',
    backgroundColor: '#D7C3A6'
  }
});
