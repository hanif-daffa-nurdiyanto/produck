"use client";

import { useRef, useState } from "react";
import { MAX_MEDIA_SIZE, MEDIA_ACCEPT } from "../constants";
import { useMediaUpload } from "../hooks/use-media";

const MediaUpload = () => {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");
  const upload = useMediaUpload();

  return (
    <form className="border border-border bg-surface p-6" onSubmit={(event) => {
      event.preventDefault();
      if (!file || upload.isPending) return;
      upload.mutate(file, { onSuccess: () => {
        setFile(null);
        if (input.current) input.current.value = "";
      } });
    }}>
      <label htmlFor="media-upload" className="block font-medium">Upload gambar</label>
      <p id="media-upload-help" className="mt-1 text-sm text-muted">JPEG, PNG, WebP, atau GIF. Maksimal 10 MB per file.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <input ref={input} id="media-upload" type="file" accept={MEDIA_ACCEPT} disabled={upload.isPending}
          aria-describedby="media-upload-help" className="min-w-0 flex-1 text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            upload.reset();
            setValidationError("");
            if (selected && (selected.size === 0 || selected.size > MAX_MEDIA_SIZE)) {
              setValidationError("Pilih file berukuran 1 byte sampai 10 MB.");
              setFile(null);
              return;
            }
            setFile(selected);
          }} />
        <button type="submit" disabled={!file || upload.isPending}
          className="bg-primary px-5 py-3 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
          {upload.isPending ? "Mengupload…" : "Upload gambar"}
        </button>
      </div>
      {upload.isPending && (
        <div role="status" className="mt-4 space-y-2 text-sm">
          <p>{upload.progress >= 99 ? "Memproses gambar…" : `Mengirim gambar: ${upload.progress}%`}</p>
          <progress value={upload.progress} max={100} aria-label="Progres upload" className="h-2 w-full accent-primary" />
        </div>
      )}
      {(validationError || upload.error) && <p role="alert" className="mt-4 text-sm text-red-700">{validationError || upload.error?.message}</p>}
      {upload.isSuccess && <p role="status" className="mt-4 text-sm text-primary">Gambar berhasil disimpan.</p>}
    </form>
  );
};

export { MediaUpload };
