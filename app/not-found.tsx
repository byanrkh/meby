import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found — Meby" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh w-full flex-col items-center justify-center gap-6 px-5 text-center">
      <Image
        src="/hatori.jpeg"
        alt="A grumpy cat"
        width={160}
        height={160}
        loading="eager"
        className="h-auto w-40 mix-blend-multiply"
      />
      <h1 className="text-2xl font-light">404, nothing here.</h1>
      <Link
        href="/"
        className="text-base text-muted transition-colors underline underline-offset-2 hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        Back to the albums
      </Link>
    </main>
  );
}
