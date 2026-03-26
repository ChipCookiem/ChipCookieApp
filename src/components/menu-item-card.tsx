import { View, Text, StyleSheet, Image, Pressable, Alert } from 'react-native'
import React from 'react'
import { deleteItem } from '../context/adminContext';
import { router } from 'expo-router';

export default function MenuItemCard(props: {name: string, src: string, id: number, nutritionLabel: string, price: number, isActive: boolean}) {
  const {name, src, id, nutritionLabel, price, isActive} = props;

  
  return (
    <View style={styles.card}>
      <View style={styles.leftSide}>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.meta}>${price.toFixed(2)}</Text>
        <Text style={styles.meta}>{isActive ? "Active" : "Hidden"}</Text>
        <View style={styles.buttonContainer}>

          {/* Delete button */}
          <Pressable style={styles.button} onPress={() => deleteItem(id, name, src, nutritionLabel)}>
            <Text style={styles.buttonText}>Delete</Text>
          </Pressable>

          {/* edit button */}
          <Pressable 
            style={styles.button} 
            onPress={() =>
              router.push({
                pathname: "/admin/tabs/menu-editor/create-item",
                params: { id: id },
              })
            }>
            <Text style={styles.buttonText}>Edit</Text>
          </Pressable>
          
        </View>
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
    marginVertical: 5,
    flexDirection: 'row',
    marginHorizontal: 'auto'
  },
  leftSide: {
    flexDirection: "column",
    width: '50%',
    marginLeft: 10,
  },
  title: {
    color: 'black',
    marginTop: 5,
    fontSize: 20,
  },
  meta: {
    color: '#767676',
    marginTop: 2
  },
  image: {
    height: 75,
    width: 75,
    marginRight: 12,
    marginLeft: 'auto',
    borderRadius: 5,
    marginVertical: 'auto'
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 'auto',
  },
  button: {
    padding: 8,
    backgroundColor: '#6B3F1D',
    borderRadius: 10,
    marginBottom: 10,
    marginRight: 10,
    width: 50,
    alignItems: 'center'
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});