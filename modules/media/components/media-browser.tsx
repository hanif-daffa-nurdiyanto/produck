"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { PageSkeleton } from "@/shared/ui/page-skeleton";
import { useMedia } from "../hooks/use-media";
import { MediaRequestError } from "../lib/media-api";
import type { MediaItem } from "../types";
import { MediaDetails } from "./media-details";

type MediaBrowserProps = { mode: "manage"; onSelect?: never } | { mode: "pick"; onSelect: (item: MediaItem) => void };

const MediaBrowser = ({ mode, onSelect }: MediaBrowserProps) => {
  const searchId = useId();
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const query = useMedia({ search, page, readyOnly: mode === "pick" });
  const selected = query.data?.items.find((item) => item.id === selectedId);
  const pageCount = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.pageSize ?? 24)));

  return (
    <div className="space-y-6">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
        event.preventDefault(); setSearch(draftSearch.trim()); setPage(1); setSelectedId(null);
      }}>
        <div className="min-w-0 flex-1">
          <label htmlFor={searchId} className="mb-2 block text-sm font-medium">Cari nama file</label>
          <input id={searchId} value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} maxLength={100}
            type="search" className="w-full border border-border bg-surface px-4 py-3" />
        </div>
        <button className="border border-border px-5 py-3 text-sm">Cari</button>
        {search.length > 0 && <button type="button" className="px-3 py-3 text-sm underline" onClick={() => {
          setSearch(""); setDraftSearch(""); setPage(1); setSelectedId(null);
        }}>Reset</button>}
      </form>
      {query.isPending && <PageSkeleton />}
      {query.error && (
        <div role="alert" className="space-y-3 border border-red-700 p-4 text-sm text-red-700">
          <p>{query.error.message}</p>
          {query.error instanceof MediaRequestError && query.error.status === 401
            ? <Link href="/cms/login" className="underline">Login kembali</Link>
            : <button type="button" className="underline" onClick={() => query.refetch()}>Coba kembali</button>}
        </div>
      )}
      {query.data && (
        <>
          <div role="status" className="text-sm text-muted">
            {query.isFetching ? "Memperbarui media…" : `${query.data.total} media`}
          </div>
          {query.data.items.length === 0 && <p className="border border-dashed border-border p-8 text-center text-muted">Belum ada media pada halaman ini.</p>}
          <div aria-busy={query.isFetching} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {query.data.items.map((item) => (
              <button key={item.id} type="button" disabled={query.isPlaceholderData}
                aria-pressed={mode === "manage" ? selectedId === item.id : undefined}
                onClick={() => { if (mode === "pick") { onSelect(item); return; } setSelectedId(item.id); }}
                className={`min-w-0 border bg-surface text-left disabled:opacity-50 ${selectedId === item.id ? "border-primary ring-1 ring-primary" : "border-border"}`}>
                {item.status === "READY" ? (
                  <Image src={`/api/media/${item.id}/content`} alt="" width={320} height={240} unoptimized
                    className="aspect-4/3 w-full bg-background object-cover" />
                ) : <span className="flex aspect-4/3 items-center justify-center bg-background p-3 text-center text-sm text-muted">{item.status === "DELETING" ? "Penghapusan tertunda" : "Upload belum selesai"}</span>}
                <span className="block truncate px-3 pt-3 text-sm font-medium">{item.name}</span>
                <span className="block px-3 pt-1 pb-3 text-xs text-muted">{(item.size / 1024 / 1024).toFixed(2)} MB</span>
              </button>
            ))}
          </div>
          <nav aria-label="Halaman media" className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <button type="button" disabled={page <= 1 || query.isPlaceholderData} className="border border-border px-4 py-2 disabled:opacity-40"
              onClick={() => { setPage(page - 1); setSelectedId(null); }}>Sebelumnya</button>
            <span>Halaman {page}</span>
            <button type="button" disabled={page >= pageCount || query.isPlaceholderData} className="border border-border px-4 py-2 disabled:opacity-40"
              onClick={() => { setPage(page + 1); setSelectedId(null); }}>Berikutnya</button>
          </nav>
          {mode === "manage" && selected && <MediaDetails key={selected.id} media={selected} onDeleted={() => {
            setSelectedId(null);
            if (query.data?.items.length === 1 && page > 1) setPage(page - 1);
          }} />}
        </>
      )}
    </div>
  );
};

export { MediaBrowser };
