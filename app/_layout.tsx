import { Stack } from "expo-router";

export default function RootLayout() {
  
  return (
    <Stack>
      <Stack.Screen name="signin" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="home" options={{
        headerBackVisible: false
      }}/>
    </Stack>
  );
}
