"use client";

import { MotionConfig, motion } from "motion/react";
import { type FormEvent, type MouseEvent, useRef, useState } from "react";
import AlbumGrid from "@/components/home/AlbumGrid";
import { createAlbum, saveArrangement } from "@/lib/actions";
import type { Album } from "@/types";

type HomeAlbumsProps = { albums: Album[]; canCreate: boolean };

const buttonClass =
  "rounded-full px-6 py-3 text-base disabled:opacity-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink";

const fields = [
  { name: "title", label: "Title", placeholder: "Album title" },
  { name: "location", label: "Location", placeholder: "Where was it?" },
  { name: "date", label: "Date", placeholder: "2026" },
];

export default function HomeAlbums({ albums, canCreate }: HomeAlbumsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(albums);
  const [removed, setRemoved] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(false);
  const [open, setOpen] = useState(false);
  const isEditing = editing && canCreate;
  const shown = isEditing ? draft : albums;

  function openModal() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  // Dialog baru ditutup setelah animasi keluar selesai.
  function closeModal() {
    setOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const title = value("title");
    if (!title || !open || pending) return;

    setPending(true);
    try {
      await createAlbum({
        title,
        location: value("location"),
        date: value("date"),
      });
      closeModal();
    } catch {
      window.alert("Couldn’t create the album. Please try again.");
    }
    setPending(false);
  }

  // Link album ditahan saat mengatur urutan.
  function handleClick(event: MouseEvent) {
    if (!isEditing || !(event.target as Element).closest("a")) return;

    event.preventDefault();
    event.stopPropagation();
    setNotice(true);
    window.setTimeout(() => setNotice(false), 2000);
  }

  function startArranging() {
    setDraft(albums);
    setRemoved([]);
    setEditing(true);
  }

  function moveAlbum(index: number, direction: 1 | -1) {
    setDraft((current) => {
      const next = [...current];
      const target = index + direction;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeAlbum(slug: string) {
    const album = draft.find((item) => item.slug === slug);
    if (!album) return;
    setDraft((current) => current.filter((item) => item.id !== album.id));
    setRemoved((current) => [...current, album.id]);
  }

  async function save() {
    setPending(true);
    try {
      await saveArrangement(
        draft.map((album) => album.id),
        removed,
      );
      setEditing(false);
    } catch {
      window.alert("Couldn’t save. Please try again.");
    }
    setPending(false);
  }

  return (
    <>
      <div onClickCapture={handleClick} inert={isEditing && pending}>
        <AlbumGrid
          albums={shown}
          editing={isEditing}
          onMove={moveAlbum}
          onRemove={removeAlbum}
        />
      </div>

      {notice && (
        <p
          role="status"
          className="fixed inset-x-0 bottom-24 z-30 mx-auto w-fit rounded-full bg-paper px-4 py-2 shadow-lg ring-1 ring-hairline"
        >
          Save or cancel first
        </p>
      )}

      {canCreate && (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] z-30 flex justify-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => setEditing(false)}
                className={`${buttonClass} bg-paper text-ink shadow-lg ring-1 ring-hairline`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={save}
                className={`${buttonClass} bg-ink text-paper shadow-lg`}
              >
                {pending ? "Saving…" : "Save"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={startArranging}
                className={`${buttonClass} bg-paper text-ink shadow-lg ring-1 ring-hairline`}
              >
                Arrange
              </button>
              <button
                type="button"
                onClick={openModal}
                className={`${buttonClass} bg-ink text-paper shadow-lg`}
              >
                + New album
              </button>
            </>
          )}
        </div>
      )}

      <MotionConfig reducedMotion="user">
        <dialog
          ref={dialogRef}
          aria-labelledby="new-album-title"
          onCancel={(e) => {
            e.preventDefault();
            closeModal();
          }}
          onClose={() => setOpen(false)}
          className="m-0 h-dvh max-h-none w-screen max-w-none items-end justify-center bg-transparent text-ink backdrop:bg-transparent open:flex md:items-center"
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeModal}
          />
          <motion.div
            className="relative w-full rounded-t-3xl bg-paper p-6 md:max-w-md md:rounded-3xl"
            variants={{
              closed: {
                opacity: 0,
                y: 80,
                scale: 0.97,
                transition: { duration: 0.2, ease: "easeIn" },
              },
              open: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: "spring", duration: 0.5, bounce: 0.2 },
              },
            }}
            initial="closed"
            animate={open ? "open" : "closed"}
            onAnimationComplete={(state) => {
              if (state !== "closed") return;
              dialogRef.current?.querySelector("form")?.reset();
              dialogRef.current?.close();
            }}
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <h2 id="new-album-title" className="text-3xl font-light">
                New album
              </h2>
              {fields.map((field) => (
                <label
                  key={field.name}
                  className="block rounded-xl bg-wash px-4 py-2 ring-1 ring-transparent focus-within:bg-paper focus-within:ring-ink"
                >
                  <span className="block text-sm text-muted">
                    {field.label}
                  </span>
                  <input
                    name={field.name}
                    placeholder={field.placeholder}
                    required={field.name === "title"}
                    autoComplete="off"
                    className="w-full bg-transparent text-xl outline-none"
                  />
                </label>
              ))}
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className={`${buttonClass} text-muted`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className={`${buttonClass} bg-ink text-paper`}
                >
                  {pending ? "Creating…" : "Create album"}
                </button>
              </div>
            </form>
          </motion.div>
        </dialog>
      </MotionConfig>
    </>
  );
}
