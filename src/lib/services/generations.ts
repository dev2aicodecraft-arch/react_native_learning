import type { SupabaseClient } from "@supabase/supabase-js";

import type { Speaker } from "@/lib/dialogue";

// A dialogue line as recorded: who said it and in which voice (a library voice key or a voices.id)
export type RecordedTurn = { speaker: Speaker; voice: string; text: string };

export type Generation = {
  id: string;
  user_id: string;
  project_id: string;
  voice: string;
  script: string;
  turns: RecordedTurn[] | null;
  status: "PENDING" | "RUNNING" | "DONE" | "FAILED";
  model: string | null;
  generation_id: string | null;
  cost_usd: number | null;
  seconds: number | null;
  audio_path: string | null;
  error: string | null;
  created_at: string;
};

// A RUNNING row, created before calling Fish so the Generating screen has something to show
export async function startGeneration(
  supabase: SupabaseClient,
  userId: string,
  {
    projectId,
    voice,
    script,
    turns,
  }: { projectId: string; voice: string; script: string; turns?: RecordedTurn[] },
) {
  const { data, error } = await supabase
    .from("generations")
    .insert({
      user_id: userId,
      project_id: projectId,
      voice,
      script,
      turns: turns ?? null,
      status: "RUNNING",
    })
    .select()
    .single();

  if (error) throw error;
  return data as Generation;
}

export async function getAudioUrl(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage.from("audio").createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}
