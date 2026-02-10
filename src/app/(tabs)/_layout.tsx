import { View, Text, Button, StyleSheet, Pressable } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Link, Redirect, Tabs, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase';
import Welcome from '../welcome';
import RootLayout from '../_layout';

export default function TabLayout() {
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);
  const router = useRouter();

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

  if (isSignedIn === null) {
    return (<Text>Loading</Text>)
  }

  if (!isSignedIn) {
    return ( <Welcome/> );
  }

  return (
    <Tabs screenOptions={{
      //headerRight: () => <Button title='settings' onPress={() => router.push('/settings')} /> //refactor this into a icon component
    }} >
      <Tabs.Screen name='index' options={{title: "Menu"}} />
      <Tabs.Screen name='previous' options={{title: "Order History"}} />
      <Tabs.Screen name='order' options={{title: "Order"}} />
      <Tabs.Screen name='account' options={{title: "Account"}} />
    </Tabs>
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