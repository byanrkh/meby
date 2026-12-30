"use client";

import { motion, useReducedMotion } from "motion/react";
import { unstable_rethrow } from "next/navigation";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import Filmstrip from "@/components/archive/Filmstrip";
import Lightbox from "@/components/archive/Lightbox";
import SortableGrid from "@/components/archive/SortableGrid";
import UploadButton from "@/components/archive/UploadButton";
import DeleteButton from "@/components/ui/DeleteButton";
import { createUploadUrl, deleteAlbum, saveAlbum } from "@/lib/actions";
import type { Photo } from "@/types";

type Fields = { title: string; location: string; date: string };

type AlbumEditorProps = Fields & {
  albumId: string;
  slug: string;
  photos: Photo[];
  canManage: boolean;
  back: ReactNode;
};

const inputClass = "w-full min-w-0 bg-transparent text-ink outline-none";

const buttonClass =
  "rounded-full px-6 py-2.5 text-base focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current";

// Lebar kolom editor, sama dengan SortableGrid.
const columnClass = "mx-auto w-full max-w-2xl px-5";

const ease = [0.65, 0, 0.35, 1] as const;

type Box = { top: number; left: number; width: number; height: number };
type Ghost = { id: number; src?: string; from: Box; to: Box };

// ids[i] adalah identitas foto pada kotak ke-i.
function measure(root: HTMLElement, ids: number[]) {
  return new Map(
    Array.from(root.querySelectorAll("li"), (item, i) => {
      const { top, left, width, height } = item.getBoundingClientRect();
      return [
        ids[i],
        {
          box: { top, left, width, height },
          src: item.querySelector("img")?.currentSrc,
        },
      ] as const;
    }),
  );
}

function onScreen({ top, left, width, height }: Box) {
  return (
    top < innerHeight &&
    top + height > 0 &&
    left < innerWidth &&
    left + width > 0
  );
}

// Bebaskan memori foto upload yang tidak jadi dipakai.
function release(photos: Photo[], keep: number[]) {
  photos.forEach((photo, id) => {
    if (!keep.includes(id) && photo.src.startsWith("blob:")) {
      URL.revokeObjectURL(photo.src);
    }
  });
}

function Pencil() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3" />
    </svg>
  );
}

function blurOnEnter(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
  event.preventDefault();
  event.currentTarget.blur();
}

// Seluruh kotak adalah label, jadi ketuk di mana saja memunculkan keyboard.
function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      className={`block cursor-text rounded-xl bg-wash px-4 pb-3 pt-2 ring-1 ring-transparent transition focus-within:bg-paper focus-within:ring-ink ${className}`}
    >
      <span className="flex items-center justify-between text-sm text-muted">
        {label}
        <Pencil />
      </span>
      {children}
    </label>
  );
}

export default function AlbumEditor({
  albumId,
  slug,
  title,
  location,
  date,
  photos,
  canManage,
  back,
}: AlbumEditorProps) {
  const [saved, setSaved] = useState<Fields>({ title, location, date });
  const [draft, setDraft] = useState<Fields>(saved);
  const [editing, setEditing] = useState(false);

  const [ghosts, setGhosts] = useState<Ghost[] | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [items, setItems] = useState(photos);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<"save" | "delete" | null>(null);
  const [savedOrder, setSavedOrder] = useState(() => photos.map((_, i) => i));
  const [draftOrder, setDraftOrder] = useState(savedOrder);
  const [viewing, setViewing] = useState<number | null>(null);
  const [warning, setWarning] = useState(false);

  const locked = pending !== null;
  // Kalau sesi habis saat edit, tampilan kembali ke mode lihat.
  const isEditing = editing && canManage;
  const order = isEditing ? draftOrder : savedOrder;
  const ordered = order.map((id) => items[id]);

  // Selama edit, link dan reload ditahan sampai Save atau Cancel.
  useEffect(() => {
    if (!isEditing) return;
    let timer = 0;

    function blockLink(event: globalThis.MouseEvent) {
      if (!(event.target as Element).closest("a[href]")) return;
      event.preventDefault();
      event.stopPropagation();
      setWarning(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setWarning(false), 2000);
    }

    function blockUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    window.addEventListener("click", blockLink, true);
    window.addEventListener("beforeunload", blockUnload);
    return () => {
      window.removeEventListener("click", blockLink, true);
      window.removeEventListener("beforeunload", blockUnload);
      window.clearTimeout(timer);
      setWarning(false);
    };
  }, [isEditing]);

  function movePhoto(id: number, overId: number) {
    setDraftOrder((current) => {
      const next = current.filter((item) => item !== id);
      next.splice(current.indexOf(overId), 0, id);
      return next;
    });
  }

  function removePhoto(id: number) {
    setDraftOrder((current) => current.filter((item) => item !== id));
  }

  function addPhotos(added: Photo[], failed: number) {
    setBusy(false);
    setItems((current) => [...current, ...added]);
    setDraftOrder((current) => [
      ...current,
      ...added.map((_, i) => items.length + i),
    ]);
    if (failed) window.alert(`${failed} file(s) couldn’t be read.`);
  }

  function openPhoto(event: MouseEvent) {
    const item = (event.target as Element).closest("li");
    if (!item?.parentElement) return;
    setViewing(Array.from(item.parentElement.children).indexOf(item));
  }

  // Catat posisi foto, ganti layout, lalu terbangkan salinannya ke posisi baru.
  function toggle(next: boolean, nextOrder = savedOrder) {
    const gallery = galleryRef.current;
    if (!gallery || reduceMotion) {
      setEditing(next);
      return;
    }

    const before = measure(gallery, order);
    flushSync(() => setEditing(next));
    const after = measure(gallery, nextOrder);

    const moving = Array.from(after).flatMap(([id, { box }]) => {
      const old = before.get(id);
      if (!old || (!onScreen(old.box) && !onScreen(box))) return [];
      return [{ id, src: old.src, from: old.box, to: box }];
    });

    setGhosts(moving.length ? moving : null);
  }

  function update(key: keyof Fields, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function open() {
    setDraft(saved);
    setDraftOrder(savedOrder);
    toggle(true);
  }

  function cancel() {
    release(items, savedOrder);
    toggle(false);
  }

  async function removeAlbum() {
    setPending("delete");
    try {
      await deleteAlbum(albumId);
    } catch (error) {
      // Redirect dari server action harus diteruskan ke Next.js.
      unstable_rethrow(error);
      window.alert("Couldn’t delete the album. Please try again.");
      setPending(null);
    }
  }

  async function save() {
    setPending("save");
    const next = [...items];
    const fields = {
      title: draft.title.trim() || saved.title,
      location: draft.location.trim() || saved.location,
      date: draft.date.trim() || saved.date,
    };

    try {
      // Foto baru di-upload dulu, satu per satu.
      for (const id of draftOrder) {
        const photo = next[id];
        if (photo.path || !photo.blob) continue;

        const { path, url } = await createUploadUrl(albumId);
        const response = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "image/jpeg" },
          body: photo.blob,
        });
        if (!response.ok) throw new Error("Upload failed");

        // Disimpan supaya tidak di-upload ulang kalau Save diulang.
        next[id] = { ...photo, path, blob: undefined };
        setItems([...next]);
      }

      await saveAlbum(
        albumId,
        fields,
        draftOrder.map((id) => ({
          path: next[id].path!,
          width: next[id].width,
          height: next[id].height,
        })),
        savedOrder
          .filter((id) => !draftOrder.includes(id))
          .map((id) => next[id].path!),
      );
    } catch (error) {
      setPending(null);
      try {
        // Redirect karena slug berubah, bukan kegagalan.
        unstable_rethrow(error);
      } catch (redirectError) {
        setEditing(false);
        throw redirectError;
      }
      window.alert("Couldn’t save. Please try again.");
      return;
    }

    setPending(null);
    setSaved(fields);
    release(next, draftOrder);
    setSavedOrder(draftOrder);
    toggle(false, draftOrder);
  }

  const count = `${ordered.length} ${ordered.length === 1 ? "photo" : "photos"}`;

  return (
    <>
      <header inert={locked}>
        <div className="px-5 md:px-10">{back}</div>
        {isEditing ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${columnClass} mt-10 grid grid-cols-2 gap-3`}
          >
            <Field label="Title" className="col-span-2">
              <textarea
                rows={1}
                value={draft.title}
                onChange={(e) => update("title", e.target.value)}
                onKeyDown={blurOnEnter}
                enterKeyHint="done"
                className={`${inputClass} block resize-none text-4xl font-light leading-tight [field-sizing:content] md:text-6xl`}
              />
            </Field>
            {(["location", "date"] as const).map((key) => (
              <Field key={key} label={key === "date" ? "Date" : "Location"}>
                <input
                  value={draft[key]}
                  onChange={(e) => update(key, e.target.value)}
                  onKeyDown={blurOnEnter}
                  enterKeyHint="done"
                  className={`${inputClass} text-xl`}
                />
              </Field>
            ))}
          </motion.div>
        ) : (
          <div className="mt-10 flex flex-col gap-3 px-5 md:flex-row md:items-end md:justify-between md:gap-10 md:px-10">
            <h1 className="text-balance text-6xl font-light leading-[0.95] md:text-7xl">
              {saved.title}
            </h1>
            <p className="shrink-0 text-lg italic text-muted md:text-right">
              {saved.location}
              {saved.location && ", "}
              {saved.date}
              <span className="block text-sm not-italic tabular-nums">
                {count}
              </span>
            </p>
          </div>
        )}
      </header>

      <div
        ref={galleryRef}
        onClick={openPhoto}
        inert={locked}
        className={`[&_li]:cursor-pointer ${isEditing ? "-mt-7 mb-auto" : ""} ${ghosts ? "[&_li]:opacity-0" : ""}`}
      >
        {isEditing ? (
          <>
            <div className={`${columnClass} mb-3`}>
              <UploadButton
                busy={busy}
                onStart={() => setBusy(true)}
                onDone={addPhotos}
              />
            </div>
            <SortableGrid
              title={saved.title}
              photos={items}
              order={draftOrder}
              onMove={movePhoto}
              onRemove={removePhoto}
            />
            <DeleteButton
              label="Delete album"
              title="Delete album?"
              className="mt-8 flex justify-center"
              onConfirm={removeAlbum}
            >
              Delete album
            </DeleteButton>
          </>
        ) : ordered.length > 0 ? (
          <Filmstrip title={saved.title} photos={ordered} morphId={slug} />
        ) : (
          <p className="text-center text-lg italic text-muted">
            No photos yet.
          </p>
        )}
      </div>

      {viewing !== null && (
        <Lightbox
          title={saved.title}
          photos={ordered}
          start={viewing}
          onClose={() => setViewing(null)}
        />
      )}

      {warning && (
        <p
          role="status"
          className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] z-30 mx-auto w-fit rounded-full bg-paper px-4 py-2 text-base text-ink shadow-lg ring-1 ring-hairline"
        >
          Save or cancel first
        </p>
      )}

      {ghosts && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20"
        >
          {ghosts.map((ghost) => (
            <motion.div
              key={ghost.id}
              className="absolute overflow-hidden rounded-md bg-wash"
              initial={ghost.from}
              animate={ghost.to}
              transition={{ duration: 0.65, ease }}
              onAnimationComplete={() => setGhosts(null)}
            >
              {ghost.src && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ghost.src}
                  alt=""
                  className="size-full object-cover"
                />
              )}
            </motion.div>
          ))}
        </div>
      )}

      {canManage && (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] z-30 flex justify-center">
          <motion.div
            layout
            transition={{ duration: 0.35, ease }}
            style={{ borderRadius: 999 }}
            className="bg-ink p-1.5 text-paper shadow-lg"
          >
            <motion.div
              layout="position"
              key={isEditing ? "edit" : "view"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-1"
            >
              {isEditing ? (
                <>
                  <button
                    type="button"
                    disabled={busy || locked}
                    onClick={cancel}
                    className={`${buttonClass} text-paper/70 hover:text-paper disabled:opacity-50`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={busy || locked}
                    onClick={save}
                    className={`${buttonClass} bg-paper text-ink disabled:opacity-50`}
                  >
                    {pending === "save" ? "Saving…" : "Save"}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={open}
                  className={`${buttonClass} flex items-center gap-2`}
                >
                  <Pencil />
                  Manage
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>
      )}
    </>
  );
}
