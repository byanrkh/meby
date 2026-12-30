import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AuthAlbumEditor from "@/components/auth/AuthAlbumEditor";
import BackLink from "@/components/transition/BackLink";
import { getAlbums } from "@/lib/albums";

export async function generateMetadata({
  params,
}: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const albums = await getAlbums();
  const album = albums.find((item) => item.slug === slug);

  return { title: album ? `${album.title} — Meby` : "Meby" };
}

const linkClass =
  "transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink";

// pb-28 memberi ruang untuk tombol Manage yang melayang.
const mainClass =
  "flex min-h-svh w-full flex-col justify-between gap-10 pt-6 pb-28 md:pt-10";

function Fallback() {
  return (
    <main className={mainClass}>
      <header className="px-5 md:px-10">
        <Link href="/" className={`text-sm text-muted ${linkClass}`}>
          Index
        </Link>
      </header>
    </main>
  );
}

export default function Page({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<Fallback />}>
      <AlbumView params={params} />
    </Suspense>
  );
}

async function AlbumView({ params }: Pick<PageProps<"/[slug]">, "params">) {
  const { slug } = await params;
  const albums = await getAlbums();
  const position = albums.findIndex((item) => item.slug === slug);

  if (position === -1) notFound();

  const album = albums[position];
  const newer = albums[position - 1];
  const older = albums[position + 1];

  return (
    <main className={mainClass}>
      <AuthAlbumEditor
        key={album.id}
        albumId={album.id}
        slug={album.slug}
        title={album.title}
        location={album.location}
        date={album.date}
        photos={album.photos}
        back={
          <BackLink
            slug={album.slug}
            className={`text-sm text-muted ${linkClass}`}
          />
        }
      />

      {older || newer ? (
        <nav
          aria-label="Other albums"
          className="mx-5 grid grid-cols-2 gap-6 border-t border-hairline pt-6 md:mx-10"
        >
          {older && (
            <Link href={`/${older.slug}`} className={`group ${linkClass}`}>
              <span className="block text-2xl text-ink md:text-4xl">
                {older.title}
              </span>
              <span className="text-sm text-muted">Previous, {older.date}</span>
            </Link>
          )}
          {newer && (
            <Link
              href={`/${newer.slug}`}
              className={`group col-start-2 text-right ${linkClass}`}
            >
              <span className="block text-2xl text-ink md:text-4xl">
                {newer.title}
              </span>
              <span className="text-sm text-muted">Next, {newer.date}</span>
            </Link>
          )}
        </nav>
      ) : (
        // Penahan supaya justify-between tidak mendorong galeri ke bawah.
        <div />
      )}
    </main>
  );
}
