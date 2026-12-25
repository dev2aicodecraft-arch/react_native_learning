import "@/global.css";
import { queryClient } from "@/lib/query/client";
import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import { setAudioModeAsync } from "expo-audio";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useSyncPlanVoices } from "@/hooks/use-sync-plan-voices";
import { useUserSync } from "@/hooks/use-user-sync";

SplashScreen.preventAutoHideAsync();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

// Play voice-overs even when the iPhone silent switch is on
setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
          <RootNavigator />
        </ClerkProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  // Runs on web and native as soon as Clerk has a session, including Settings and other stack screens
  useUserSync();
  useSyncPlanVoices();

  useEffect(() => {
    if (isLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isLoaded]);

  if (!isLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Browser checkout from the native app. Clerk SSO may land here before a web session exists. */}
      <Stack.Screen name="upgrade" />
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        {/* <Stack.Screen name="settings" options={{ presentation: "modal" }} /> */}
        <Stack.Screen
          name="settings"
          options={{
            presentation: "formSheet",
            animation: "slide_from_bottom",
            sheetAllowedDetents: [0.55, 0.92],
            sheetInitialDetentIndex: 1,
            sheetGrabberVisible: true,
            sheetCornerRadius: 24,
          }}
        />
        <Stack.Screen name="new" options={{ presentation: "modal" }} />
        <Stack.Screen name="clone" options={{ presentation: "modal" }} />
        <Stack.Screen name="record" options={{ presentation: "modal" }} />
        <Stack.Screen name="generation/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="studio" />
        <Stack.Screen name="voices" />
        <Stack.Screen name="library" />
      </Stack.Protected>
    </Stack>
  );
}
