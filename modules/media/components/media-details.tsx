"use client";

import { useId, useRef, useState } from "react";
import { useMediaAlt, useMediaDelete } from "../hooks/use-media";
import type { MediaItem } from "../types";

const MediaDetails = ({ media, onDeleted }: { media: MediaItem; onDeleted: () => void }) => {
  const [alt, setAlt] = useState(media.alt);
  const save = useMediaAlt();
  const deletion = useMediaDelete();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const inputId = useId();
  const busy = save.isPending || deletion.isPending;

  return (
    <section aria-label="Detail media" className="space-y-5 border border-border bg-surface p-6">
      <div>
        <h2 className="break-words text-lg font-medium">{media.name}</h2>
        <p className="mt-2 text-sm text-muted">{media.mimeType} · {(media.size / 1024 / 1024).toFixed(2)} MB · Digunakan {media.usageCount} kali</p>
      </div>
      {media.status === "READY" && (
        <form onSubmit={(event) => {
          event.preventDefault();
          if (busy) return;
          const value = alt.trim();
          setAlt(value);
          save.mutate({ id: media.id, alt: value });
        }}>
          <label htmlFor={inputId} className="block text-sm font-medium">Alt text</label>
          <p className="mt-1 text-sm text-muted">Deskripsikan gambar untuk membantu pengguna pembaca layar.</p>
          <textarea id={inputId} value={alt} maxLength={500} disabled={busy} rows={3}
            onChange={(event) => { setAlt(event.target.value); save.reset(); }}
            className="mt-3 w-full border border-border bg-background px-4 py-3" />
          <button type="submit" disabled={busy || alt === media.alt}
            className="mt-3 bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
            {save.isPending ? "Menyimpan…" : "Simpan alt text"}
          </button>
          {save.isSuccess && <p role="status" className="mt-3 text-sm text-primary">Alt text tersimpan.</p>}
          {save.error && <p role="alert" className="mt-3 text-sm text-red-700">{save.error.message}</p>}
        </form>
      )}
      {media.status !== "READY" && <p className="text-sm text-muted">{media.status === "DELETING"
        ? "Penghapusan belum selesai. Coba hapus kembali."
        : "Upload belum selesai. Jika terputus, media dapat dibersihkan setelah 15 menit."}</p>}
      <div className="border-t border-border pt-5">
        <button type="button" disabled={busy || media.usageCount > 0} onClick={() => { deletion.reset(); dialog.current?.showModal(); }}
          className="border border-red-700 px-4 py-2 text-sm text-red-700 disabled:opacity-50">Hapus media</button>
        {media.usageCount > 0 && <p className="mt-2 text-sm text-muted">Lepaskan pemakaian media sebelum menghapusnya.</p>}
        {deletion.error && <p role="alert" className="mt-3 text-sm text-red-700">{deletion.error.message}</p>}
      </div>
      <dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => { if (deletion.isPending) event.preventDefault(); }}
        className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md border border-border bg-surface p-8 text-foreground backdrop:bg-black/40">
        <h2 id={titleId} className="text-xl font-medium">Hapus media ini?</h2>
        <p className="mt-3 break-words leading-7 text-muted">Gambar “{media.name}” akan dihapus secara permanen.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" disabled={deletion.isPending} onClick={() => dialog.current?.close()} className="border border-border px-4 py-2">Batal</button>
          <button type="button" disabled={deletion.isPending} className="bg-red-700 px-4 py-2 text-white disabled:opacity-50"
            onClick={async () => {
              try {
                await deletion.mutateAsync(media.id);
                dialog.current?.close();
                onDeleted();
              } catch { dialog.current?.close(); }
            }}>
            {deletion.isPending ? "Menghapus…" : "Hapus permanen"}
          </button>
        </div>
      </dialog>
    </section>
  );
};

export { MediaDetails };
