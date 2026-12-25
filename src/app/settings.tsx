import { useAuth, useUser } from "@clerk/expo";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { PLAN_LIMITS } from "@/lib/plans";

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();
  const { pro, limits } = usePlan();  
  const upgrade = useUpgrade();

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
      <Text className="mb-1 text-[15px] text-muted">
        {user?.primaryEmailAddress?.emailAddress}
      </Text>
      <Text className="mb-6 text-[15px] font-bold text-ink">
        {pro ? "Timbr Pro" : "Timbr Free"} · {limits.monthlyVoiceOvers}{" "}
        voice-overs a month
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => upgrade.mutate(pro ? { manage: true } : undefined)}
        disabled={upgrade.isPending}
        className="mb-3 h-[52px] items-center justify-center rounded-button bg-accent-soft active:opacity-80"
      >
        {upgrade.isPending ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Text className="text-base font-bold text-accent">
            {pro ? "Manage subscription" : "Upgrade to Pro"}
          </Text>
        )}
      </Pressable>
      {!pro && (
        <Text className="mb-6 text-[13px] text-muted">
          Pro unlocks {PLAN_LIMITS.pro.monthlyVoiceOvers} voice-overs a month,
          every accent, and unlimited clones.
        </Text>
      )}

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
