import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { VoicePicker } from "@/components/voice-picker";
import colors from "@/constants/colors";
import { useProjectQuery } from "@/hooks/queries/use-projects-query";
import { useUsageQuery } from "@/hooks/queries/use-usage-query";
import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { useUpgrade } from "@/hooks/use-upgrade";
import { isDialogue, parseDialogue } from "@/lib/dialogue";
import { messageFor } from "@/lib/errors";
import { PLAN_LIMITS } from "@/lib/plans";
import { queryKeys } from "@/lib/query/keys";
import { estimateSeconds } from "@/lib/script-guards";
import { startGeneration } from "@/lib/services/generations";
import { approveProject } from "@/lib/services/projects";
import { findLibraryVoice } from "@/lib/voices";
import { SPEEDS, useStudioStore } from "@/store/studio-store";

// "Approve and record" / "Pick voices and record": choose voices and speed, then start the recording.
export default function Record() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ projectId: string | string[] }>();
  const projectId = Array.isArray(params.projectId)
    ? params.projectId[0]
    : params.projectId;
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const { data: project, isError, isLoading } = useProjectQuery(projectId);
  const usage = useUsageQuery();
  const { voice, guestVoice, speed, setSpeed, setGuestVoice } = useStudioStore();

  const dialogue = !!project && isDialogue(project);
  const lineByLine =
    dialogue && [voice, guestVoice].some((id) => !findLibraryVoice(id));

  const start = useMutation({
    mutationFn: async () => {
      const current = project!;
      await approveProject(supabase, current.id);
      const turns = dialogue
        ? (current.turns ?? parseDialogue(current.script)).map((turn) => ({
            ...turn,
            voice: turn.speaker === "Host" ? voice : guestVoice,
          }))
        : undefined;
      return startGeneration(supabase, user!.id, {
        projectId: current.id,
        voice,
        script: current.script,
        turns,
      });
    },
    onSuccess: (generation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(user?.id) });
      router.replace({
        pathname: "/generation/[id]",
        params: { id: generation.id, start: "1" },
      });
    },
    onError: (error) => Alert.alert("Couldn't start recording", messageFor(error)),
  });

  const record = () => {
    if (!project || !user) return;
    if (usage.data && usage.data.left <= 0) {
      Alert.alert(
        "That's this month's limit",
        pro
          ? "You've used all of this month's voice-overs. More on the 1st."
          : `Free includes ${PLAN_LIMITS.free.monthlyVoiceOvers} voice-overs a month. Pro has ${PLAN_LIMITS.pro.monthlyVoiceOvers}.`,
        pro
          ? [{ text: "OK" }]
          : [
              { text: "Not now", style: "cancel" },
              { text: "See Pro", onPress: () => upgrade.mutate() },
            ],
      );
      return;
    }

    if (dialogue && voice === guestVoice) {
      Alert.alert(
        "Pick two voices",
        "The Host and the Guest need different voices so you can tell them apart.",
      );
      return;
    }

    start.mutate();
  };

  if (!projectId) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-5">
        <Text className="mb-4 text-center text-[15px] text-muted">
          Open a script from Studio to record it.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={8}
        >
          <Text className="text-base font-semibold text-accent">Close</Text>
        </Pressable>
      </View>
    );
  }

  if (isLoading || (!project && !isError)) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (isError || !project) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-5">
        <Text className="mb-4 text-center text-[15px] text-muted">
          Couldn't load this script. Go back to Studio and try again.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={8}
        >
          <Text className="text-base font-semibold text-accent">Close</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}
    >
      <View className="mb-4 flex-row items-center justify-between px-5">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-extrabold text-ink">
            {dialogue ? "Record this dialogue" : "Record this script"}
          </Text>
          <Text className="text-[13px] text-muted">
            v{project.revision} · {project.word_count} words
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={8}
        >
          <Text className="text-base font-semibold text-accent">Close</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-4"
        keyboardShouldPersistTaps="handled"
      >
        {dialogue ? (
          <>
            <View className="gap-2">
              <Text className="text-sm font-bold text-ink">Host</Text>
              <VoicePicker />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-bold text-ink">Guest</Text>
              <VoicePicker value={guestVoice} onChange={setGuestVoice} />
            </View>
          </>
        ) : (
          <View className="gap-2">
            <Text className="text-sm font-bold text-ink">Voice</Text>
            <VoicePicker />
          </View>
        )}

        <View className="gap-2">
          <Text className="text-sm font-bold text-ink">Speed</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {SPEEDS.map((item) => (
              <Chip
                key={item}
                label={`${item}×`}
                selected={speed === item}
                onPress={() => setSpeed(item)}
              />
            ))}
          </View>
        </View>

        <Text className="text-[13px] text-muted">
          About {Math.round(estimateSeconds(project.word_count) / speed)}s long
          {usage.data ? ` · Uses 1 of ${usage.data.left} left this month` : ""}
        </Text>
        {lineByLine && (
          <Text className="text-[13px] text-muted">
            A cloned voice records the dialogue one line at a time, so it takes a
            little longer.
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={record}
          disabled={start.isPending}
          className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
        >
          {start.isPending ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">
              {dialogue ? "Record dialogue" : "Record voice-over"}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
