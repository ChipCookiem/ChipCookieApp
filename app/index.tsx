import { Link } from 'expo-router';
import { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";


export default function Index() {
  return (
    <View style={styles.view}>
      <Text style={styles.title}>ChipCookie</Text>

      <View style={styles.buttonContainer}>
        <Link href='/signin' style={styles.link}>Sign In</Link>
        <Link href='/signup' style={styles.link}>Sign Up</Link>

        <Link href='/aboutus' style={styles.link}>About Us</Link>
        <Link href='/reviews' style={styles.link}>Reviews</Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    flex: 1,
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

  link: {
    fontSize: 16,
    padding: 10,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "lightgray",
    borderRadius: 20,
    margin: 'auto',
    marginVertical: 10,
    width: 100,
    textAlign: 'center'
  },

  buttonContainer: {
    marginBottom: '50%'
  }
});