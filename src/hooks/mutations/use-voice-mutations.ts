import { router } from "expo-router";
import { Alert } from "react-native";

import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";

export function useStartClone() {
  const { pro, limits } = usePlan();
  const upgrade = useUpgrade();
  const count = useVoicesQuery().data?.length ?? 0;

  return () => {
    if (count < limits.clonedVoices) {
      router.push("/clone");
      return;
    }
    Alert.alert(
      "You've cloned your voice",
      pro
        ? "Delete a cloned voice to make room for a new one."
        : "Free includes one cloned voice. Delete yours to record it again, or get unlimited clones with Pro.",
      pro
        ? [{ text: "OK" }]
        : [
            { text: "Not now", style: "cancel" },
            { text: "See Pro", onPress: () => upgrade.mutate() },
          ],
    );
  };
}
