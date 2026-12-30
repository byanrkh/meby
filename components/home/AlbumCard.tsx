"use client";

import Image from "next/image";
import Link from "next/link";
import { type MouseEvent, useRef } from "react";
import { useMorph } from "@/components/transition/Morph";
import type { Album } from "@/types";

type AlbumCardProps = {
  album: Album;
  isFirst: boolean;
};

export default function AlbumCard({ album, isFirst }: AlbumCardProps) {
  const coverRef = useRef<HTMLDivElement>(null);
  const startMorph = useMorph();
  const cover = album.photos[0]?.src;

  function handleClick(event: MouseEvent) {
    // Klik untuk buka di tab baru tidak perlu animasi.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (coverRef.current) startMorph(album.slug, coverRef.current, "center");
  }

  return (
    <Link
      href={`/${album.slug}`}
      onClick={handleClick}
      className="group block focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div
        ref={coverRef}
        data-morph-card={album.slug}
        className="relative aspect-[3/2] overflow-hidden bg-wash"
      >
        {cover && (
          <Image
            src={cover}
            alt={album.title}
            fill
            sizes="(min-width: 1152px) 504px, (min-width: 768px) 50vw, 100vw"
            loading={isFirst ? "eager" : "lazy"}
            fetchPriority={isFirst ? "high" : "auto"}
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4 md:mt-5">
        <h2 className="text-xl leading-tight text-ink md:text-2xl">
          {album.title}
        </h2>
        <p className="shrink-0 text-sm tabular-nums text-muted">{album.date}</p>
      </div>
    </Link>
  );
}
