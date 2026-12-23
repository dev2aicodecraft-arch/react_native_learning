import type { SupabaseClient } from "@supabase/supabase-js";

import type { ProjectFormat } from "@/lib/formats";
import type { Generation } from "@/lib/services/generations";

export type Project = {
  id: string;
  user_id: string;
  title: string;
  brief: string;
  format: ProjectFormat;
  target_seconds: number;
  speakers: 1 | 2;
  status: "DRAFT" | "APPROVED";
  script: string;
  word_count: number;
  revision: number;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type LibraryProject = Project & { clip: Generation | null };

export async function getLibrary(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*, generations(*)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data as (Project & { generations: Generation[] })[]).map(({ generations, ...project }) => ({
    ...project,
    clip:
      generations
        .filter((generation) => generation.status === "DONE")
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null,
  })) as LibraryProject[];
}

export async function deleteProject(supabase: SupabaseClient, projectId: string) {
  const { data: generations, error: listError } = await supabase
    .from("generations")
    .select("audio_path")
    .eq("project_id", projectId);
  if (listError) throw listError;

  const paths = generations.map((row) => row.audio_path).filter((path): path is string => !!path);
  if (paths.length) {
    const { error } = await supabase.storage.from("audio").remove(paths);
    if (error) throw error;
  }

  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) throw error;
}
