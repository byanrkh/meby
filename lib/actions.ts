"use server";

import { updateTag } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { deleteFiles, signUpload } from "@/lib/r2";
import { createClient } from "@/lib/supabase/server";

type Fields = { title: string; location: string; date: string };
type PhotoInput = { path: string; width: number; height: number };

// Slug yang sudah dipakai route lain.
const reserved = ["login"];

async function requireEditor() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_editor");
  if (error || data !== true) throw new Error("Not allowed");
  return supabase;
}

// ownId dikecualikan supaya album tidak bentrok dengan slug-nya sendiri.
async function makeSlug(
  supabase: Awaited<ReturnType<typeof requireEditor>>,
  title: string,
  ownId?: string,
) {
  const { data, error } = await supabase.from("albums").select("id, slug");
  if (error) throw new Error(error.message);

  const taken = [
    ...reserved,
    ...data.filter((album) => album.id !== ownId).map((album) => album.slug),
  ];
  const base =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "album";
  let slug = base;
  for (let i = 2; taken.includes(slug); i++) {
    slug = `${base}-${i}`;
  }
  return slug;
}

export async function createAlbum({ title, location, date }: Fields) {
  const supabase = await requireEditor();
  const name = title.trim();
  if (!name) throw new Error("Title is required");

  const result = await supabase.from("albums").insert({
    slug: await makeSlug(supabase, name),
    title: name,
    location: location.trim(),
    date: date.trim() || String(new Date().getFullYear()),
  });
  if (result.error) throw new Error(result.error.message);

  updateTag("albums");
}

export async function createUploadUrl(albumId: string) {
  await requireEditor();
  const path = `${albumId}/${crypto.randomUUID()}.jpg`;
  return { path, url: await signUpload(path) };
}

export async function saveAlbum(
  albumId: string,
  fields: Fields,
  photos: PhotoInput[],
  removed: string[],
) {
  const supabase = await requireEditor();
  const inAlbum = (path: string) => path.startsWith(`${albumId}/`);

  if (![...photos.map((photo) => photo.path), ...removed].every(inAlbum)) {
    throw new Error("Invalid photo path");
  }

  const current = await supabase
    .from("albums")
    .select("title, slug")
    .eq("id", albumId)
    .single();
  if (current.error) throw new Error(current.error.message);

  // Slug hanya dibuat ulang kalau judulnya berubah.
  const slug =
    fields.title === current.data.title
      ? current.data.slug
      : await makeSlug(supabase, fields.title, albumId);

  const album = await supabase
    .from("albums")
    .update({ ...fields, slug })
    .eq("id", albumId);
  if (album.error) throw new Error(album.error.message);

  if (photos.length > 0) {
    const { error } = await supabase.from("photos").upsert(
      photos.map(({ path, width, height }, position) => ({
        album_id: albumId,
        path,
        width,
        height,
        position,
      })),
      { onConflict: "path" },
    );
    if (error) throw new Error(error.message);
  }

  if (removed.length > 0) {
    const { error } = await supabase
      .from("photos")
      .delete()
      .in("path", removed);
    if (error) throw new Error(error.message);
    await deleteFiles(removed);
  }

  updateTag("albums");

  if (slug !== current.data.slug) redirect(`/${slug}`, RedirectType.replace);
}

export async function saveArrangement(order: string[], removed: string[]) {
  const supabase = await requireEditor();

  const results = await Promise.all(
    order.map((id, position) =>
      supabase.from("albums").update({ position }).eq("id", id),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);

  if (removed.length > 0) {
    const files = await supabase
      .from("photos")
      .select("path")
      .in("album_id", removed);
    if (files.error) throw new Error(files.error.message);

    const { error } = await supabase.from("albums").delete().in("id", removed);
    if (error) throw new Error(error.message);
    await deleteFiles(files.data.map((photo) => photo.path));
  }

  updateTag("albums");
}

export async function deleteAlbum(albumId: string) {
  await saveArrangement([], [albumId]);
  redirect("/");
}
