import { StyleSheet, Text, View, Button } from "react-native";
import { Link } from 'expo-router';
import { useState } from "react";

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
      <Link href='/signin' style={styles.button}>Sign In</Link>
      <Link href='/signup' style={styles.button}>Sign Up</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    margin: 'auto',
  },
  button: {
    borderRadius: 10,
    backgroundColor: 'gray',
    padding: 20,
    margin: 10
  }
});