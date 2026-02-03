import { StyleSheet, Text, View, Button } from "react-native";
import { Link } from 'expo-router';
import { useState } from "react";

export default function Index() {
  return (
    <View style={styles.view}>
      <Text style={styles.title}>Welcome to ChipCookie</Text>
      <Link href='/signin' style={styles.button}>Sign In</Link>
      <Link href='/signup' style={styles.button}>Sign Up</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    marginHorizontal: 'auto',
  },
  title: {
    fontSize: 30,
    marginTop: '15%',
    marginBottom: '60%'
  },
  button: {
    borderRadius: 10,
    backgroundColor: 'gray',
    width: 100,
    padding: 20,
    marginHorizontal: 'auto',
    marginVertical: 10,
    textAlign: 'center',
  }
});