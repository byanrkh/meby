"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Hanya untuk tampil/sembunyi tombol. Keamanan data ada di RLS Supabase.
export function useLoggedIn() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_, session) =>
      setLoggedIn(Boolean(session)),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return loggedIn;
}
