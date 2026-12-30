import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Album } from "@/types";

// Baca publik tanpa cookie, supaya bisa di-cache.
export async function getAlbums(): Promise<Album[]> {
  "use cache";
  cacheTag("albums");
  cacheLife("hours");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const { data, error } = await supabase
    .from("albums")
    .select("id, slug, title, location, date, photos(path, width, height)")
    .order("position")
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "photos" })
    .order("created_at", { referencedTable: "photos" });

  if (error) throw new Error(error.message);

  return data.map((album) => ({
    ...album,
    photos: album.photos.map((photo) => ({
      ...photo,
      src: `${process.env.NEXT_PUBLIC_CDN_URL}/${photo.path}`,
    })),
  }));
}
