import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { TriageProvider } from "../src/context/TriageContext";
import { theme } from "../src/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TriageProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: true,
            headerTransparent: true,
            headerShadowVisible: false,
            headerTintColor: theme.colors.foreground,
            headerTitleStyle: {
              fontWeight: "600",
              fontSize: 17,
              color: theme.colors.foreground,
            },
            contentStyle: { backgroundColor: "transparent" },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="body-map" options={{ headerShown: false }} />
          <Stack.Screen name="symptoms" options={{ title: "" }} />
          <Stack.Screen name="photo" options={{ title: "" }} />
          <Stack.Screen name="review" options={{ title: "" }} />
          <Stack.Screen name="result" options={{ title: "Your report", headerBackVisible: false }} />
          <Stack.Screen name="sessions" options={{ title: "Sessions" }} />
        </Stack>
      </TriageProvider>
    </SafeAreaProvider>
  );
}
