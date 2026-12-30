import { View, Text, StyleSheet, Image, Pressable } from 'react-native'
import React from 'react'
import { deleteItem, setSoldOutStatus } from '../context/adminContext';
import { router } from 'expo-router';

export default function MenuItemCard(props: {name: string, src: string, id: number, nutritionLabel: string | null, price: number, isActive: boolean, isSoldOut?: boolean}) {
  const {name, src, id, nutritionLabel, price, isActive, isSoldOut = false} = props;

  
  return (
    <View style={styles.card}>
      <View style={styles.leftSide}>
        <Text style={styles.title} numberOfLines={2}>{name}</Text>
        <Text style={styles.meta}>${price.toFixed(2)}</Text>
        <Text style={styles.meta}>{isActive ? "Active" : "Hidden"}</Text>
        {isSoldOut ? <Text style={styles.soldOutMeta}>Sold out</Text> : null}
        <View style={styles.buttonContainer}>
          <Pressable style={styles.button} onPress={() => deleteItem(id, name, src, nutritionLabel)} testID={`${name}-delete-btn`} >
            <Text style={styles.buttonText}>Delete</Text>
          </Pressable>
          <Pressable 
            style={styles.button} 
            onPress={() =>
              router.push({
                pathname: "/admin/tabs/menu-editor/create-item",
                params: { id: id },
              })
            }>
            <Text style={styles.buttonText} numberOfLines={1}>Edit</Text>
          </Pressable>
          <Pressable
            style={[styles.button, isSoldOut ? styles.availableButton : styles.soldOutButton]}
            onPress={() => {
              void setSoldOutStatus(id, !isSoldOut);
            }}
            testID={`${name}-sold-out-btn`}
            accessibilityRole="button"
            accessibilityLabel={isSoldOut ? `Mark ${name} available` : `Mark ${name} sold out`}
          >
            <Text style={styles.buttonText} numberOfLines={1}>{isSoldOut ? "Available" : "Sold out"}</Text>
          </Pressable>
        </View>
      </View>
      <Image style={styles.image} source={{ uri: src }} />
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F3E7D3", // beige
    borderRadius: 16,
    alignSelf: "stretch",
    minHeight: 122,
    marginVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E3D4BF",
    overflow: "hidden",
  },
  leftSide: {
    flex: 1,
    flexDirection: "column",
    marginRight: 10,
    minWidth: 0,
  },
  title: {
    color: '#3B2A1A',
    marginTop: 2,
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 24,
  },
  meta: {
    color: '#767676',
    marginTop: 2,
    fontSize: 14,
    fontWeight: "600",
  },
  soldOutMeta: {
    color: '#9B2C2C',
    marginTop: 2,
    fontSize: 14,
    fontWeight: "800",
  },
  image: {
    height: 84,
    width: 84,
    flexShrink: 0,
    borderRadius: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 'auto'
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#6B3F1D',
    borderRadius: 11,
    marginBottom: 10,
    marginRight: 10,
    minWidth: 70,
    alignItems: 'center'
  },
  soldOutButton: {
    backgroundColor: '#9B2C2C',
  },
  availableButton: {
    backgroundColor: '#2F6B3F',
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
