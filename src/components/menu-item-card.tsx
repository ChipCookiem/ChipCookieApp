import { View, Text, StyleSheet, Image } from 'react-native'
import React from 'react'

export default function MenuItemCard(props: {name: string, src: string}) {
  const {name, src} = props;
  
  
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{name}</Text>
      <Image style={styles.image} src={src}/>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F3E7D3", // beige
    borderRadius: 22,
    width: 170,
    height: 170,
    flex: 1,
    margin: 10,
    maxWidth: '45%'
  },
  title: {
    color: 'black',
    marginTop: 5,
    marginLeft: 10,
    fontSize: 20,
  },
  image: {
    height: '80%',
    width: '80%',
    margin: 'auto'
  },
});