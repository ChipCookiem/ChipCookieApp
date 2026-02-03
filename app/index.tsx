import { StyleSheet, Text, View } from "react-native";
import { Link, Stack } from 'expo-router';

export default function Index() {
  return (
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