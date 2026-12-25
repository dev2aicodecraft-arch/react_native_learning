import { Chip } from "@/components/chip";
import { VoiceAvatar } from "@/components/voice-avtar";
import { useStartClone } from "@/hooks/mutations/use-voice-mutations";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { useVoiceInfo } from "@/hooks/use-voice-info";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import { messageFor } from "@/lib/errors";
import { ACCENTS, LIBRARY_VOICES, LibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function PlayButton({
  playing,
  loading,
  onPress,
  disabled,
}: {
  playing: boolean;
  loading: boolean;
  light?: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={playing ? "Pause preview" : "Play preview"}
      onPress={onPress}
      disabled={loading || disabled}
      hitSlop={6}
      className={`h-10 w-10 items-center justify-center rounded-full active:opacity-80 ${disabled ? "bg-blue-300" : "bg-blue-600"}`}
    >
      {loading ? (
        <ActivityIndicator color={"#ffffff"} />
      ) : (
        <SymbolView
          name={
            playing
              ? { ios: "pause.fill", android: "pause", web: "pause" }
              : { ios: "play.fill", android: "play_arrow", web: "play_arrow" }
          }
          size={16}
          tintColor="#ffffff"
        />
      )}
    </Pressable>
  );
}

export default function Voice() {
  const insets = useSafeAreaInsets();
  const [accent, setAccent] = useState<string | null>(null);
  const voiceInfo = useVoiceInfo();
  const preview = useVoicePreview();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const startClone = useStartClone();
  const setVoice = useStudioStore((state) => state.setVoice);
  const locked = (voice: LibraryVoice) => !voice.free && !pro;
  const freeCount = LIBRARY_VOICES.filter((voice) => voice.free).length;
  const libraryVoices = LIBRARY_VOICES.filter(
    (voice) => !accent || voice.accent === accent,
  );

  const library = useStudioStore((state) => state.library);

  const choose = (voice: LibraryVoice) => {
    if (!locked(voice)) {
      setVoice(voice.id);
      return;
    }
    Alert.alert(
      `${voice.name} is on Pro`,
      "Free includes 3 library voices. Upgrade to unlock every accent and voice.",
      [
        { text: "Not now", style: "cancel" },
        { text: "See Pro", onPress: () => upgrade.mutate() },
      ],
    );
  };

  
  const play = async (voice: LibraryVoice) => {
    if (locked(voice)) {
      choose(voice);
      return;
    }

    try {
      await preview.toggle(voice.id);
    } catch (error) {
      Alert.alert("Couldn't play the preview", messageFor(error));
    }
  };

  return (
    <View className="flex-1 bg-background ">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-3 pb-[110px] pt-4"
        contentContainerStyle={
          Platform.OS === "android"
            ? { paddingTop: insets.top + 16 }
            : undefined
        }
      >
        <View className="flex-row items-center justify-between px-5">
          <Text className="text-[30px] font-extrabold tracking-[-0.6px] text-ink">
            Voices
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={startClone}
            className="rounded-tag bg-accent-soft px-2.5 py-1 active:opacity-80"
          >
            <Text className="text-sm font-bold text-accent">+ Clone</Text>
          </Pressable>
        </View>

        <View className="flex-row items-baseline justify-between px-5 pt-3">
          <Text className="text-lg font-bold text-ink">Library voices</Text>
          <Text className="text-[13px] text-muted">
            {pro
              ? "All unlocked"
              : `${freeCount} free · ${LIBRARY_VOICES.length - freeCount} with Pro`}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5 px-4"
        >
          <Chip
            small
            label="All"
            selected={!accent}
            onPress={() => setAccent(null)}
          />
          {ACCENTS.map((item) => (
            <Chip
              key={item}
              small
              label={item}
              selected={accent === item}
              onPress={() => setAccent(item)}
            />
          ))}
        </ScrollView>

        <View>
          {libraryVoices.map((voice, index) => (
            <View
              key={voice.id}
              className={`flex-row items-center gap-3 px-3.5 py-3 ${index ? "border-t border-line" : ""}`}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  selected: library === voice.id,
                  disabled: locked(voice),
                }}
                onPress={() => choose(voice)}
                className="flex-1 flex-row items-center gap-3 active:bg-card-muted"
              >
                <View className={locked(voice) ? "opacity-50" : undefined}>
                  <VoiceAvatar voice={voiceInfo(voice.id)} />
                </View>
                <View
                  className={`flex-1 gap-0.5 ${locked(voice) ? "opacity-50" : ""}`}
                >
                  <View className="flex-row items-center gap-2">
                    <Text className="text-base font-bold text-ink">
                      {voice.name}
                    </Text>
                    {locked(voice) && (
                      <Text className="overflow-hidden rounded-tag bg-accent-soft px-2 py-[3px] text-xs font-bold text-accent">
                        Pro
                      </Text>
                    )}
                  </View>
                  <Text className="text-[13px] text-muted">
                    {voice.style} · {voice.accent} {voice.gender.toLowerCase()}
                  </Text>
                </View>
              </Pressable>
              <PlayButton
                disabled={locked(voice)}
                playing={preview.playingId === voice.id}
                loading={preview.loadingId === voice.id}
                onPress={() => play(voice)}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
