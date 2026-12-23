import type { SupabaseClient } from "@supabase/supabase-js";

export type Generation = {
  id: string;
  user_id: string;
  project_id: string;
  voice: string;
  script: string;
  status: "PENDING" | "RUNNING" | "DONE" | "FAILED";
  model: string | null;
  generation_id: string | null;
  cost_usd: number | null;
  seconds: number | null;
  audio_path: string | null;
  error: string | null;
  created_at: string;
};

export async function getAudioUrl(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage.from("audio").createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}
