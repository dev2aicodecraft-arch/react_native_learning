import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import { useSupabase } from "@/hooks/use-supabase";
import { messageFor } from "@/lib/errors";
import { deleteProject, type LibraryProject } from "@/lib/services/projects";
import { useStudioStore } from "@/store/studio-store";

export function useConfirmDeleteProject() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: async (project: LibraryProject) => {
      await deleteProject(supabase, project.id);
      const studio = useStudioStore.getState();
      if (studio.projectId === project.id) studio.setProjectId(null);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects", user?.id] }),
  });

  return (project: LibraryProject) =>
    Alert.alert(
      "Delete this project?",
      "Its chat, script and recordings go too. It doesn't give back this month's voice-overs.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            remove.mutate(project, { onError: (error) => Alert.alert("Couldn't delete it", messageFor(error)) }),
        },
      ],
    );
}
