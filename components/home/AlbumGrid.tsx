import AlbumCard from "@/components/home/AlbumCard";
import DeleteButton from "@/components/ui/DeleteButton";
import type { Album } from "@/types";

type AlbumGridProps = {
  albums: Album[];
  editing: boolean;
  onMove: (index: number, direction: 1 | -1) => void;
  onRemove: (slug: string) => void;
};

const roundClass =
  "grid size-11 place-items-center rounded-full bg-paper/90 text-xl text-ink shadow disabled:opacity-30 focus-visible:outline focus-visible:outline-1 focus-visible:outline-ink";

export default function AlbumGrid({
  albums,
  editing,
  onMove,
  onRemove,
}: AlbumGridProps) {
  if (albums.length === 0) {
    return <p className="mt-20 text-center text-muted">No albums yet.</p>;
  }

  return (
    <ul className="animate-enter mt-12 grid grid-cols-1 gap-y-14 md:mt-28 md:grid-cols-2 md:gap-x-16 md:gap-y-24 md:pb-32">
      {albums.map((album, index) => (
        <li key={album.slug} className="relative md:even:translate-y-32">
          <AlbumCard album={album} isFirst={index === 0} />
          {editing && (
            <>
              <div className="absolute left-2 top-2 flex gap-2">
                <button
                  type="button"
                  aria-label={`Move ${album.title} earlier`}
                  disabled={index === 0}
                  onClick={() => onMove(index, -1)}
                  className={roundClass}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${album.title} later`}
                  disabled={index === albums.length - 1}
                  onClick={() => onMove(index, 1)}
                  className={roundClass}
                >
                  ↓
                </button>
              </div>
              <DeleteButton
                label={`Delete ${album.title}`}
                title="Delete album?"
                className="absolute right-2 top-2"
                onConfirm={() => onRemove(album.slug)}
              />
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
