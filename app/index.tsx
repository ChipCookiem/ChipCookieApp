import { Link } from 'expo-router';
import { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";


export default function Index() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  if (isSignedIn) return(
    <View>
      <Text>Signed in</Text>
      <Button title="Sign out" onPress={() => setIsSignedIn(false)} />
    </View>
  )
  else return (
    <View style={styles.view}>
      <Text style={styles.title}>ChipCookie</Text>

  <View style={styles.view}>

      <Link href='/signin' style={styles.button}>Sign In</Link>
      <Link href='/signup' style={styles.button}>Sign Up</Link>

    <View style={styles.view}>
      <Link href='/aboutus' style={styles.link}>About Us</Link>
      <Link href='/reviews' style={styles.link}>Reviews</Link>
    </View>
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
    padding: 5,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "white",
    margin: 'auto',
  },
  button: {
    borderRadius: 10,
    backgroundColor: 'gray',
    padding: 20,
    margin: 10
  }

});