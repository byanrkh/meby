"use client";

import { useLoggedIn } from "@/components/auth/useLoggedIn";
import HomeAlbums from "@/components/home/HomeAlbums";
import { createClient } from "@/lib/supabase/client";
import type { Album } from "@/types";

export default function AuthHomeAlbums({ albums }: { albums: Album[] }) {
  const loggedIn = useLoggedIn();

  return (
    <>
      {loggedIn && (
        <button
          type="button"
          onClick={() => createClient().auth.signOut({ scope: "local" })}
          className="absolute inset-x-0 top-6 mx-auto w-fit text-sm text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink md:top-10"
        >
          Log out
        </button>
      )}
      <HomeAlbums albums={albums} canCreate={loggedIn} />
    </>
  );
}
