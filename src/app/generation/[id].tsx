import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function GenerationPlayer() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}>
      <View className="mb-6 flex-row items-center justify-between">
        <Text className="text-2xl font-extrabold text-ink">Player</Text>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8}>
          <Text className="text-base font-semibold text-accent">Close</Text>
        </Pressable>
      </View>
      <Text className="text-[15px] text-muted">Recording {id}</Text>
    </View>
  );
}
