import { Stack } from "expo-router";

export default function RootLayout() {
  
  return (
    <Stack>
      <Stack.Screen name="index" options={{title: "Welcome"}} />
      <Stack.Screen name="signin" options={{title: "Sign up"}} />
      <Stack.Screen name="signup" options={{title: "Sign in"}} />
      <Stack.Screen name="home" options={{
        headerBackVisible: false
      }}/>
    </Stack>
  );
}
