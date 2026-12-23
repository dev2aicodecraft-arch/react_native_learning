
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import { AppState, Networking, Platform } from "react-native";
import * as Network from "expo-network";


export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});



// basically this will be used when any user will leave the app and then comeback then this will be remember this last page.
if (Platform.OS !== "web") {
  // React Native has no window focus, so refetch stale queries when the app comes back to the foreground
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener("change", (state) => setFocused(state === "active"));
    return () => subscription.remove();
  });

  // Pause queries while offline and retry them as soon as the phone reconnects
  onlineManager.setEventListener((setOnline) => {
    const subscription = Network.addNetworkStateListener((state) => setOnline(!!state.isConnected));
    return () => subscription.remove();
  });
}
