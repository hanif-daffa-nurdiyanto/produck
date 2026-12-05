"use client";

import { useId, useRef, useState } from "react";
import type { MediaItem } from "../types";
import { MediaBrowser } from "./media-browser";

type MediaPickerProps = { onSelect: (media: MediaItem) => void; disabled?: boolean; label?: string };

const MediaPicker = ({ onSelect, disabled = false, label = "Pilih gambar" }: MediaPickerProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" disabled={disabled} onClick={() => { setOpen(true); dialog.current?.showModal(); }}
        className="border border-border px-4 py-2 text-sm disabled:opacity-50">{label}</button>
      <dialog ref={dialog} aria-labelledby={titleId} onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-5xl overflow-y-auto border border-border bg-background p-6 text-foreground backdrop:bg-black/40">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-medium">Pilih gambar</h2>
          <button type="button" className="border border-border px-4 py-2 text-sm" onClick={() => dialog.current?.close()}>Tutup</button>
        </div>
        {open && <MediaBrowser mode="pick" onSelect={(media) => { onSelect(media); dialog.current?.close(); }} />}
      </dialog>
    </>
  );
};

export { MediaPicker };
