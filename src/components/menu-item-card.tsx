import { View, Text, StyleSheet, Image, Pressable } from 'react-native'
import React from 'react'
import { deleteItem } from '../context/adminContext';

export default function MenuItemCard(props: {name: string, src: string, id: number, nutritionLabel: string}) {
  const {name, src, id, nutritionLabel} = props;

  
  return (
    <View style={styles.card}>
      <View style={styles.leftSide}>
        <Text style={styles.title}>{name}</Text>
        <Pressable style={styles.deleteButton} onPress={() => deleteItem(id, name, src, nutritionLabel)}>
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
      <Image style={styles.image} src={src}/>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F3E7D3", // beige
    borderRadius: 14,
    width: "100%",
    minHeight: 104,
    marginVertical: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: "center",
  },
  leftSide: {
    flexDirection: "column",
    flex: 1,
    paddingRight: 10,
  },
  title: {
    color: 'black',
    marginTop: 2,
    marginLeft: 2,
    fontSize: 20,
    fontWeight: "700",
  },
  image: {
    height: 75,
    width: 75,
    marginLeft: 'auto',
    borderRadius: 8,
  },
  deleteButton: {
    padding: 8,
    marginTop: 10,
    marginRight: 'auto',
    backgroundColor: '#6B3F1D',
    borderRadius: 10,
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});