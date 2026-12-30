"use client";

import { type ChangeEvent, useRef } from "react";
import type { Photo } from "@/types";

type UploadButtonProps = {
  busy: boolean;
  onStart: () => void;
  onDone: (photos: Photo[], failed: number) => void;
};

const maxSide = 2560;

// Perkecil ke JPEG supaya storage hemat dan upload cepat.
async function readPhoto(file: File): Promise<Photo> {
  const original = URL.createObjectURL(file);

  try {
    const image = new window.Image();
    image.src = original;
    await image.decode();

    const scale = Math.min(
      1,
      maxSide / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const width = Math.round(image.naturalWidth * scale);
    const height = Math.round(image.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("Resize failed");

    return { src: URL.createObjectURL(blob), blob, width, height };
  } finally {
    URL.revokeObjectURL(original);
  }
}

export default function UploadButton({
  busy,
  onStart,
  onDone,
}: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    // Dikosongkan supaya file yang sama bisa dipilih lagi.
    event.target.value = "";
    if (files.length === 0) return;

    onStart();
    const photos: Photo[] = [];
    // Satu per satu supaya HP tidak kehabisan memori.
    for (const file of files) {
      try {
        photos.push(await readPhoto(file));
      } catch {}
    }
    onDone(photos, files.length - photos.length);
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleChange}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="group flex w-full cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/20 px-6 py-10 text-ink transition-colors hover:border-ink/60 hover:bg-wash disabled:cursor-wait disabled:opacity-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span className="grid size-12 place-items-center rounded-full bg-ink text-paper transition-transform group-hover:scale-105">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>
    </>
  );
}
