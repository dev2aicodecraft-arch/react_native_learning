import { useAuth, useUser } from "@clerk/expo";
import { useEffect } from "react";

import { useSupabase } from "@/hooks/use-supabase";

// Keeps the signed-in Clerk user in the users table: adds the row on first sign-in
// and updates it when the name, email or photo changes
export function useUserSync() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const supabase = useSupabase();

  const clerkId = user?.id;
  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName ?? null;
  const imageUrl = user?.hasImage ? user.imageUrl : null;

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !clerkId || !email) return;

    let cancelled = false;

    const sync = async () => {
      // The session token can lag a tick behind the signed-in user object
      let token: string | null = null;
      for (let attempt = 0; attempt < 5 && !token; attempt++) {
        token = await getToken();
        if (!token) await new Promise((resolve) => setTimeout(resolve, 200));
      }
      if (cancelled) return;
      if (!token) {
        console.error("Couldn't sync user: Clerk session token is missing");
        return;
      }

      const { error } = await supabase
        .from("users")
        .upsert(
          { clerk_id: clerkId, email, name, image_url: imageUrl },
          { onConflict: "clerk_id" },
        );
      if (cancelled) return;
      if (error) {
        console.error(
          "Couldn't sync user:",
          error.message,
          error.code ?? "",
          error.details ?? "",
        );
      }
    };

    void sync();
    return () => {
      cancelled = true;
    };
  }, [supabase, getToken, isLoaded, isSignedIn, clerkId, email, name, imageUrl]);
}
