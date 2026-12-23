import { router } from "expo-router";
import { create } from "zustand";

import { DEFAULT_VOICE_ID } from "@/lib/voices";

type StudioState = {
  projectId: string | null;
  voice: string;
  clone: string | null;
  setProjectId: (projectId: string | null) => void;
};

export const useStudioStore = create<StudioState>((set) => ({
  projectId: null,
  voice: DEFAULT_VOICE_ID,
  clone: null,
  setProjectId: (projectId) => set({ projectId }),
}));

export function openProject(projectId: string) {
  useStudioStore.getState().setProjectId(projectId);
  router.navigate("/studio");
}
