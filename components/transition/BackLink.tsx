"use client";

import Link from "next/link";
import { useMorph } from "@/components/transition/Morph";

type BackLinkProps = { slug: string; className: string };

export default function BackLink({ slug, className }: BackLinkProps) {
  const startMorph = useMorph();

  function handleClick() {
    const photo = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-morph="${slug}"]`),
    ).find((element) => element.offsetWidth > 0);
    if (!photo) return;

    // Kalau foto pertama sudah tergeser keluar layar, cukup fade biasa.
    const { left, right, top, bottom } = photo.getBoundingClientRect();
    if (right < 80 || left > innerWidth - 80) return;
    if (bottom < 0 || top > innerHeight) return;

    startMorph(slug, photo, "center", "data-morph-card");
  }

  return (
    <Link href="/" onClick={handleClick} className={className}>
      Index
    </Link>
  );
}
