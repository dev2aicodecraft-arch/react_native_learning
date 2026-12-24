import { useAuth, useUser } from "@clerk/expo";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();

  return (
    <View
      className="flex-1 bg-background px-5"
      style={{ paddingTop: 16, paddingBottom: insets.bottom + 16 }}
    >
      <View className="mb-6 flex-row items-center justify-between">
        <Text className="text-2xl font-extrabold text-ink">Settings</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={8}
        >
          <Text className="text-base font-semibold text-accent">Close</Text>
        </Pressable>
      </View>
      <Text className="mb-6 text-[15px] text-muted">
        {user?.primaryEmailAddress?.emailAddress}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => signOut()}
        className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
      >
        <Text className="text-base font-bold text-on-button">Sign out</Text>
      </Pressable>
    </View>
  );
}
