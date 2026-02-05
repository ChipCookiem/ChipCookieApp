import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function aboutus() {
  return (
    <View style={styles.view}>
        <Text style={styles.title}>Our Reviews</Text>
        <Text style={styles.subtext}>Read what our loyal customers have to say!</Text>
        <Link href='/tabs/menu' style={styles.link}>Home</Link>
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
    padding: 50,
},

link: {
    fontSize: 16,
    padding: 5,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "white",
  },
});