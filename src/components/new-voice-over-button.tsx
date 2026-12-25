import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

import colors from "@/constants/colors";

// Floating "+" on Home that opens the New voice-over modal.
export function NewVoiceOverButton() {
  const isWeb = Platform.OS === "web";
  const bottom = isWeb ? 0 : -90;
  return (
    <SafeAreaView
      edges={{ bottom: true }}
      style={{ position: "absolute", right: 0, bottom: bottom }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New voice-over"
        onPress={() => router.push("/new")}
        className="mb-4 mr-6 h-[62px] w-[62px] items-center justify-center rounded-full bg-button active:opacity-80"
        style={{ boxShadow: "0 10px 24px -8px rgba(29, 58, 138, 0.55)" }}
      >
        <SymbolView
          name={{ ios: "plus", android: "add", web: "add" }}
          size={28}
          tintColor={colors["on-button"]}
        />
      </Pressable>
    </SafeAreaView>
  );
}
