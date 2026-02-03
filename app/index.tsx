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
      <Link href='/signin'>Sign In</Link>
      <Link href='/signup'>Sign Up</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    margin: 'auto',
  }
});