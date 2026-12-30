"use client";

import { useState } from "react";
import { createStory } from "@/lib/story";

type ShareButtonProps = {
  src: string | string[];
  title: string;
  className: string;
  label?: string;
};

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ShareButton({
  src,
  title,
  className,
  label = "Share",
}: ShareButtonProps) {
  const sources = [src].flat();
  const key = [title, ...sources].join("\n");
  const [ready, setReady] = useState<{ key: string; file: File } | null>(null);
  const [pending, setPending] = useState(false);
  const file = ready?.key === key ? ready.file : null;

  async function share() {
    let image = file;

    // Gambar baru dibuat saat diklik, supaya halaman tidak berat.
    if (!image) {
      setPending(true);
      try {
        image = await createStory(sources, title);
      } catch {
        window.alert("Couldn’t create the image. Please try again.");
        setPending(false);
        return;
      }
      setReady({ key, file: image });
      setPending(false);
    }

    if (!navigator.canShare?.({ files: [image] })) {
      download(image);
      return;
    }

    try {
      await navigator.share({ files: [image] });
    } catch (error) {
      const { name } = error as Error;
      // AbortError: menu ditutup. NotAllowedError: perlu diklik sekali lagi.
      if (name !== "AbortError" && name !== "NotAllowedError") download(image);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      disabled={pending}
      className={className}
    >
      {pending ? "Preparing…" : file ? "Tap to share" : label}
    </button>
  );
}
