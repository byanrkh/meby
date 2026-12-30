"use client";

import Image from "next/image";
import { useMotionValueEvent, useScroll } from "motion/react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import ShareButton from "@/components/archive/ShareButton";
import type { Photo } from "@/types";

type FilmstripProps = {
  title: string;
  photos: Photo[];
  morphId: string;
};

const buttonClass =
  "transition-colors hover:text-ink disabled:opacity-30 disabled:hover:text-muted focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink";

export default function Filmstrip({ title, photos, morphId }: FilmstripProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const frameRef = useRef(0);
  const [index, setIndex] = useState(0);
  const { scrollXProgress } = useScroll({ container: trackRef });

  useMotionValueEvent(scrollXProgress, "change", (progress) => {
    const next = Math.round(progress * (photos.length - 1));
    setIndex(Math.min(Math.max(next, 0), photos.length - 1));
  });

  function stopGlide() {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let target = 0;

    function glide() {
      if (!track) return;

      current += (target - current) * 0.1;
      track.scrollLeft = current;

      if (Math.abs(target - current) > 0.5) {
        frameRef.current = requestAnimationFrame(glide);
      } else {
        track.scrollLeft = target;
        frameRef.current = 0;
      }
    }

    function handleWheel(event: WheelEvent) {
      if (!track || event.ctrlKey || reduceMotion.matches) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const max = track.scrollWidth - track.clientWidth;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      const from = frameRef.current ? target : track.scrollLeft;
      const next = Math.min(Math.max(from + delta, 0), max);

      if (next === from) return;

      event.preventDefault();
      target = next;

      if (!frameRef.current) {
        current = track.scrollLeft;
        frameRef.current = requestAnimationFrame(glide);
      }
    }

    track.addEventListener("wheel", handleWheel, { passive: false });
    track.addEventListener("pointerdown", stopGlide);

    return () => {
      track.removeEventListener("wheel", handleWheel);
      track.removeEventListener("pointerdown", stopGlide);
      stopGlide();
    };
  }, []);

  function step(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;

    stopGlide();

    const max = track.scrollWidth - track.clientWidth;
    const stops = Array.from(track.children, (child) => {
      const item = child as HTMLElement;
      const center =
        item.offsetLeft + item.offsetWidth / 2 - track.clientWidth / 2;
      return Math.min(Math.max(center, 0), max);
    });

    const left =
      direction === 1
        ? stops.find((stop) => stop > track.scrollLeft + 2)
        : stops.findLast((stop) => stop < track.scrollLeft - 2);

    if (left === undefined) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  if (photos.length === 0) {
    return <p className="text-center text-muted">No photos yet.</p>;
  }

  return (
    <section aria-label={`Photos from ${title}`}>
      <ul
        ref={trackRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative flex snap-x snap-mandatory items-center gap-4 overflow-x-auto overscroll-x-contain px-[7.5vw] [scrollbar-width:none] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink md:snap-none md:items-end md:gap-6 md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, photoIndex) => {
          const ratio = photo.width / photo.height;

          return (
            <li
              key={photo.src ?? photoIndex}
              data-morph={photoIndex === 0 ? morphId : undefined}
              style={{ "--ratio": ratio, aspectRatio: ratio } as CSSProperties}
              className={`relative shrink-0 snap-center overflow-hidden bg-wash md:w-[min(calc(var(--ratio)*64svh),80vw)] ${
                ratio >= 1
                  ? "w-[85vw]"
                  : "w-[min(72vw,calc(var(--ratio)*60svh))]"
              }`}
            >
              {photo.src && (
                <Image
                  src={photo.src}
                  alt={`${title}, photo ${photoIndex + 1}`}
                  fill
                  sizes="(min-width: 768px) 80vw, 85vw"
                  loading={photoIndex < 2 ? "eager" : "lazy"}
                  draggable={false}
                  className="object-cover"
                />
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-center justify-between gap-6 px-5 text-sm text-muted md:px-10">
        <p className="shrink-0 tabular-nums">
          {index + 1} / {photos.length}
        </p>
        <ShareButton
          src={photos.map((photo) => photo.src)}
          title={title}
          label="Share album"
          className={buttonClass}
        />
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={index === 0}
            className={buttonClass}
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={index === photos.length - 1}
            className={buttonClass}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
