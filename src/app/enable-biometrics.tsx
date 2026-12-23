import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function EnableBiometrics() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 justify-end bg-background px-5" style={{ paddingBottom: insets.bottom + 24 }}>
      <Text className="mb-2 text-2xl font-extrabold text-ink">Turn on biometric sign-in?</Text>
      <Text className="mb-6 text-[15px] text-muted">You can skip this for now and keep using email.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
      >
        <Text className="text-base font-bold text-on-button">Not now</Text>
      </Pressable>
    </View>
  );
}
