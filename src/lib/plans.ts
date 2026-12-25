import { DEFAULT_VOICE, findLibraryVoice } from "@/lib/voices";

// What each Clerk Billing plan allows. The features on the pricing card are labels only:
// the app checks the plan itself with has({ plan: "pro" }) and picks these limits.
// Voice-overs are counted per calendar month on both plans.
export const PLAN_LIMITS = {
  free: { monthlyVoiceOvers: 10, clonedVoices: 1, libraryVoices: 3 },
  pro: { monthlyVoiceOvers: 300, clonedVoices: Infinity, libraryVoices: Infinity },
};

// Clones the user already owns stay usable after a downgrade. Library voices follow the plan.
export function canUseVoice(
  voiceId: string | null | undefined,
  pro: boolean,
  cloneIds: readonly string[],
) {
  if (!voiceId) return false;
  if (cloneIds.includes(voiceId)) return true;
  const voice = findLibraryVoice(voiceId);
  return !!voice && (pro || voice.free);
}

export function allowedVoiceId(
  voiceId: string,
  pro: boolean,
  cloneIds: readonly string[],
  fallback = DEFAULT_VOICE.id,
) {
  return canUseVoice(voiceId, pro, cloneIds) ? voiceId : fallback;
}
