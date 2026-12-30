"use client";

import Image from "next/image";
import { motion } from "motion/react";
import DeleteButton from "@/components/ui/DeleteButton";
import type { Photo } from "@/types";

type SortableGridProps = {
  title: string;
  photos: Photo[];
  order: number[];
  onMove: (id: number, overId: number) => void;
  onRemove: (id: number) => void;
};

const roundClass =
  "grid size-11 place-items-center rounded-full bg-paper/90 text-xl text-ink shadow disabled:opacity-30 focus-visible:outline focus-visible:outline-1 focus-visible:outline-ink";

export default function SortableGrid({
  title,
  photos,
  order,
  onMove,
  onRemove,
}: SortableGridProps) {
  return (
    <ul className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 px-5 sm:grid-cols-2">
      {order.map((id, position) => (
        <motion.li
          key={id}
          layout="position"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target === e.currentTarget)
              e.currentTarget.click();
          }}
          className="relative aspect-[3/2] overflow-hidden rounded-xl bg-wash"
        >
          <Image
            src={photos[id].src}
            alt={`${title}, photo ${position + 1}`}
            fill
            sizes="(min-width: 640px) 310px, 100vw"
            className="object-cover"
          />
          {position === 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-paper/90 px-3 py-1 text-sm text-ink">
              Cover
            </span>
          )}
          <DeleteButton
            label={`Delete photo ${position + 1}`}
            title="Delete photo?"
            className="absolute right-2 top-2"
            onConfirm={() => onRemove(id)}
          />
          <div
            className="absolute bottom-2 right-2 flex cursor-default gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label={`Move photo ${position + 1} earlier`}
              disabled={position === 0}
              onClick={() => onMove(id, order[position - 1])}
              className={roundClass}
            >
              <span aria-hidden="true" className="sm:hidden">
                ↑
              </span>
              <span aria-hidden="true" className="hidden sm:inline">
                ←
              </span>
            </button>
            <button
              type="button"
              aria-label={`Move photo ${position + 1} later`}
              disabled={position === order.length - 1}
              onClick={() => onMove(id, order[position + 1])}
              className={roundClass}
            >
              <span aria-hidden="true" className="sm:hidden">
                ↓
              </span>
              <span aria-hidden="true" className="hidden sm:inline">
                →
              </span>
            </button>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
