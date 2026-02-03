import { Stack } from "expo-router";

export default function RootLayout() {
  
  return (
    <Stack>
      <Stack.Screen name="index" options={{title: "Welcome", headerTitle: ""}} />
      <Stack.Screen name="signin" options={{title: "Sign up", headerBackButtonDisplayMode: 'generic'}} />
      <Stack.Screen name="signup" options={{title: "Sign in", headerBackButtonDisplayMode: 'generic'}} />
      <Stack.Screen name="aboutus" options={{title: "About Us", headerBackButtonDisplayMode: 'generic'}} />
      <Stack.Screen name="reviews" options={{title: "Reviews", headerBackButtonDisplayMode: 'generic'}} />
      <Stack.Screen name="home" options={{
        headerBackVisible: false
      }}/>
    </Stack>
  );
}
