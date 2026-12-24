import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { Chip } from "@/components/chip";
import { VoiceAvatar } from "@/components/voice-avtar";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useVoiceInfo } from "@/hooks/use-voice-info";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import {
  ACCENTS,
  findLibraryVoice,
  LIBRARY_VOICES,
  type Accent,
} from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// A row of voice avatars: clones first, then the library voices the plan includes.
// By default the choice lives in the studio store. A dialogue Guest passes its own value and onChange.
export function VoicePicker({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (voice: string) => void;
}) {
  const { pro } = usePlan();
  const clones = useVoicesQuery().data ?? [];
  const storeVoice = useStudioStore((state) => state.voice);
  const setStoreVoice = useStudioStore((state) => state.setVoice);
  const selected = value ?? storeVoice;
  const setVoice = onChange ?? setStoreVoice;
  const preview = useVoicePreview();
  const [accent, setAccent] = useState<Accent>(
    findLibraryVoice(selected)?.accent ?? "American",
  );

  const voiceInfo = useVoiceInfo();
  const voices = [
    ...clones,
    ...LIBRARY_VOICES.filter((voice) =>
      pro ? voice.accent === accent : voice.free,
    ),
  ].map(({ id }) => ({
    id,
    ...voiceInfo(id),
  }));

  const chooseAccent = (next: Accent) => {
    setAccent(next);
    const current = findLibraryVoice(selected);
    if (current && current.accent !== next) {
      setVoice(LIBRARY_VOICES.find((voice) => voice.accent === next)!.id);
    }
  };

  const choose = (voiceId: string) => {
    setVoice(voiceId);
    preview.toggle(voiceId).catch(() => {});
  };

  return (
    <View className="gap-2.5">
      {pro && (
        <View className="flex-row flex-wrap gap-1.5">
          {ACCENTS.map((item) => (
            <Chip
              key={item}
              label={item}
              small
              selected={accent === item}
              onPress={() => chooseAccent(item)}
            />
          ))}
        </View>
      )}
      <View className="flex-row flex-wrap gap-2">
        {voices.map((voice) => {
          const active = selected === voice.id;
          return (
            <Pressable
              key={voice.id}
              accessibilityRole="button"
              accessibilityLabel={voice.name}
              onPress={() => choose(voice.id)}
              className="w-14 items-center gap-1 active:opacity-80"
            >
              <View
                className={`h-12 w-12 items-center justify-center rounded-full border-2 ${active ? "border-accent" : "border-transparent"}`}
              >
                <VoiceAvatar voice={voice} size={44}>
                  {preview.loadingId === voice.id ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : preview.playingId === voice.id ? (
                    <SymbolView
                      name={{
                        ios: "speaker.wave.2.fill",
                        android: "volume_up",
                        web: "volume_up",
                      }}
                      size={16}
                      tintColor="#ffffff"
                    />
                  ) : null}
                </VoiceAvatar>
              </View>
              <Text
                className={`text-xs ${active ? "font-bold text-ink" : "text-muted"}`}
                numberOfLines={1}
              >
                {voice.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
