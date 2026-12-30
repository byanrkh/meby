"use client";

import { type ReactNode, useId, useRef } from "react";

type DeleteButtonProps = {
  label: string;
  title: string;
  className?: string;
  // Kalau diisi, pemicunya tombol teks. Kalau kosong, tombol ×.
  children?: ReactNode;
  onConfirm: () => void;
};

const iconClass =
  "grid size-11 cursor-pointer place-items-center rounded-full bg-ink/60 text-paper shadow backdrop-blur transition hover:bg-red-600 active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

const textClass =
  "cursor-pointer rounded-full px-6 py-2.5 text-base text-red-600 transition-colors hover:bg-red-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-red-600";

const actionClass =
  "flex-1 rounded-full py-3 text-base focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function DeleteButton({
  label,
  title,
  className = "",
  children,
  onConfirm,
}: DeleteButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  function close() {
    dialogRef.current?.close();
  }

  return (
    // Klik di sini tidak boleh ikut membuka foto.
    <div className={className} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={label}
        onClick={() => dialogRef.current?.showModal()}
        className={children ? textClass : iconClass}
      >
        {children ?? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-auto w-[min(20rem,calc(100vw-2.5rem))] cursor-default rounded-3xl bg-paper text-center text-ink shadow-2xl backdrop:bg-ink/50 open:animate-enter"
      >
        <div className="p-6">
          <h2 id={titleId} className="text-3xl font-light">
            {title}
          </h2>
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={close}
              className={`${actionClass} bg-wash`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                close();
                onConfirm();
              }}
              className={`${actionClass} bg-red-600 text-white`}
            >
              Delete
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
