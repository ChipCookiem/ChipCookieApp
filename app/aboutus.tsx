import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function aboutus() {
  return (
    <View style={styles.view}>
        <Text style={styles.title}>About Us</Text>
        <Text style={styles.subtext}>
ChipCookie is a small at home bake to order business, we cater to anyone in need of a sweet treat! Maryam started her business………..
 </Text>
        <Link href='/home' style={styles.link}>Home</Link>
        </View>
    
  )
}

const styles = StyleSheet.create({
  view: {
    backgroundColor: "#fff",
    alignItems: 'center',
    justifyContent: 'center',
  },

title: {
    flex: 1,
    padding: 20,
    fontSize: 32,
    fontWeight: "bold",
  },

subtext: {
    fontSize: 12,
    flex: 2,
},

link: {
    fontSize: 16,
    padding: 5,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "white",
  },

});
