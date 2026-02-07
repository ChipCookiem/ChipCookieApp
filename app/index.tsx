import { Link } from 'expo-router';
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { supabase } from "../lib/supabase";


export default function Index() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data}) => {
      setIsSignedIn(!!data.session);
    });

    const {data:sub} = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(!!session);
    });

    return () => {
      sub.subscription.unsubscribe(); 
    };
  }, []);

  if (isSignedIn) return(
    <View>
      <Text>Signed in</Text>
      <Button title="Sign out" onPress={() => supabase.auth.signOut()} />
    </View>
  );
  else return (
    <View style={styles.view}>
      <Text style={styles.title}>ChipCookie</Text>

      <View style={styles.buttonContainer}>
        <Link href='/signin' style={styles.link}>Sign In</Link>
        <Link href='/signup' style={styles.link}>Sign Up</Link>
        <Link href='/aboutus' style={styles.link}>About Us</Link>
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
    margin: "auto",
    marginVertical: 10,
    width: 100,
    textAlign: 'center'
  },
  
  button: {
    borderRadius: 10,
    backgroundColor: 'gray',
    padding: 20,
    margin: 10
  },

  buttonContainer: {
    marginBottom: '50%'
  }
});