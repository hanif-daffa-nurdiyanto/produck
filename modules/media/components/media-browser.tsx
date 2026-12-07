"use client";

import Image from "next/image";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { useId, useState } from "react";
import { Pagination } from "@/shared/ui/pagination";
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
  const applySearch = () => {
    setSearch(draftSearch.trim()); setPage(1); setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div role="search" aria-label="Pencarian media" className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={searchId} className="mb-2 block text-sm font-medium">Cari nama file</label>
          <input id={searchId} value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} maxLength={100}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault(); event.stopPropagation(); applySearch();
            }}
            type="search" className="w-full border border-border bg-surface px-4 py-3" />
        </div>
        <button type="button" aria-label="Cari media" title="Cari media" onClick={applySearch}
          className="cms-button cms-button-outline cms-button-icon"><Search size={18} aria-hidden="true" /></button>
        {search.length > 0 && <button type="button" aria-label="Reset pencarian" title="Reset pencarian" className="cms-button cms-button-outline cms-button-icon" onClick={() => {
          setSearch(""); setDraftSearch(""); setPage(1); setSelectedId(null);
        }}><RotateCcw size={18} aria-hidden="true" /></button>}
      </div>
      {query.isPending && <PageSkeleton />}
      {query.error && (
        <div role="alert" className="space-y-3 border border-destructive p-4 text-sm text-destructive">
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
                className={`min-w-0 overflow-hidden rounded-lg border bg-surface text-left transition-colors hover:border-primary/40 disabled:opacity-50 ${selectedId === item.id ? "border-primary ring-1 ring-primary" : "border-border"}`}>
                {item.status === "READY" ? (
                  <Image src={`/api/media/${item.id}/content`} alt="" width={320} height={240} unoptimized
                    className="aspect-4/3 w-full bg-background object-cover" />
                ) : <span className="flex aspect-4/3 items-center justify-center bg-background p-3 text-center text-sm text-muted">{item.status === "DELETING" ? "Penghapusan tertunda" : "Upload belum selesai"}</span>}
                <span className="block truncate px-3 pt-3 text-sm font-medium">{item.name}</span>
                <span className="block px-3 pt-1 pb-3 text-xs text-muted">{(item.size / 1024 / 1024).toFixed(2)} MB</span>
              </button>
            ))}
          </div>
          <Pagination label="Halaman media" page={page} totalPages={pageCount} disabled={query.isPlaceholderData}
            onPageChange={(next) => { setPage(next); setSelectedId(null); }} />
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
