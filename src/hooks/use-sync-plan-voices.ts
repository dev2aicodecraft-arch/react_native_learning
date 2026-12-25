import { useEffect } from "react";

import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { allowedVoiceId, canUseVoice } from "@/lib/plans";
import { DEFAULT_VOICE, findLibraryVoice, LIBRARY_VOICES } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// If Pro ends, a Pro library voice left in the studio store falls back to a free voice.
export function useSyncPlanVoices() {
  const { pro } = usePlan();
  const clones = useVoicesQuery().data;
  const voice = useStudioStore((state) => state.voice);
  const guestVoice = useStudioStore((state) => state.guestVoice);
  const library = useStudioStore((state) => state.library);
  const setVoice = useStudioStore((state) => state.setVoice);
  const setGuestVoice = useStudioStore((state) => state.setGuestVoice);

  useEffect(() => {
    // Wait for clones so a selected clone is not treated as a locked library voice
    if (!clones) return;
    const cloneIds = clones.map((clone) => clone.id);

    const nextVoice = allowedVoiceId(voice, pro, cloneIds);
    if (nextVoice !== voice) setVoice(nextVoice);

    const nextGuest = allowedVoiceId(
      guestVoice,
      pro,
      cloneIds,
      LIBRARY_VOICES[1].id,
    );
    if (nextGuest !== guestVoice) setGuestVoice(nextGuest);

    if (findLibraryVoice(library) && !canUseVoice(library, pro, cloneIds)) {
      useStudioStore.setState({ library: DEFAULT_VOICE.id });
    }
  }, [clones, guestVoice, library, pro, setGuestVoice, setVoice, voice]);
}
