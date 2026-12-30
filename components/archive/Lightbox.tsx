"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/types";

type LightboxProps = {
  title: string;
  photos: Photo[];
  start: number;
  onClose: () => void;
};

const buttonClass =
  "px-3 py-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-1 focus-visible:outline-paper";

export default function Lightbox({
  title,
  photos,
  start,
  onClose,
}: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const photo = photos[index];

  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  function step(direction: 1 | -1) {
    setIndex((i) => Math.min(Math.max(i + direction, 0), photos.length - 1));
  }

  return (
    <dialog
      ref={ref}
      aria-label={`Photos from ${title}`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-ink text-paper open:flex"
    >
      <div className="flex justify-end p-3">
        <button type="button" onClick={onClose} className={buttonClass}>
          Close
        </button>
      </div>
      <motion.div
        key={index}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) step(1);
          if (info.offset.x > 60) step(-1);
        }}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative min-h-0 flex-1 cursor-grab"
      >
        {photo.src ? (
          <Image
            src={photo.src}
            alt={`${title}, photo ${index + 1}`}
            fill
            sizes="100vw"
            draggable={false}
            className="object-contain"
          />
        ) : (
          <p className="grid size-full place-items-center">No image yet</p>
        )}
      </motion.div>
      <div className="flex items-center justify-between p-3 text-sm tabular-nums">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={index === 0}
          className={buttonClass}
        >
          Prev
        </button>
        <span>
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={index === photos.length - 1}
          className={buttonClass}
        >
          Next
        </button>
      </div>
    </dialog>
  );
}
