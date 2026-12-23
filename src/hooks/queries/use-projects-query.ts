import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { getLibrary } from "@/lib/services/projects";

export function useLibraryQuery() {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.library(user?.id),
    queryFn: () => getLibrary(supabase, user!.id),
    enabled: !!user,
  });
}
