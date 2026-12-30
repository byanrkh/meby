import AuthHomeAlbums from "@/components/auth/AuthHomeAlbums";
import Header from "@/components/home/Header";
import { getAlbums } from "@/lib/albums";

export default async function Page() {
  const albums = await getAlbums();

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-28 pt-6 md:px-10 md:pb-40 md:pt-10">
      <h1 className="sr-only">Meby</h1>
      <Header />
      <AuthHomeAlbums albums={albums} />
    </main>
  );
}
