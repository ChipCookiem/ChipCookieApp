import { View, Text, StyleSheet, Image, Pressable, Alert } from 'react-native'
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
    borderRadius: 16,
    width: '95%',
    height: 100,
    flex: 1,
    margin: 5,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: "#E3D4BF",
  },
  leftSide: {
    flexDirection: "column",
    width: '56%',
    paddingTop: 4,
  },
  title: {
    color: '#3B2A1A',
    marginTop: 6,
    marginLeft: 12,
    marginRight: 6,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.2,
    lineHeight: 25,
  },
  image: {
    height: 75,
    width: 75,
    marginRight: 12,
    marginLeft: 'auto',
    borderRadius: 5,
    marginVertical: 'auto'
  },
  deleteButton: {
    padding: 8,
    marginTop: 'auto',
    marginRight: 'auto',
    backgroundColor: '#6B3F1D',
    borderRadius: 10,
    margin: 10,
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});