"use client";

import Link from "next/link";
import { Pagination } from "@/shared/ui/pagination";
import { ExternalLink, Eye, Pencil, Plus, Search, Trash2, Send, ArchiveRestore } from "lucide-react";
import { CmsButton, cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { CmsPageHeader } from "@/shared/ui/cms/cms-page-header";
import { formatCmsDate } from "@/shared/ui/cms/format-cms-date";
import { useRef, useState } from "react";
import { PageSkeleton } from "@/shared/ui/page-skeleton";
import { useAdminProducts, useDeleteProduct, useProductStatus } from "../hooks/use-products";
import type { Product, ProductFilters } from "../types";

const ProductAdminList = () => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<ProductFilters>({ search: "", category: "", status: "", page: 1 });
  const [selected, setSelected] = useState<Product | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const query = useAdminProducts(filters);
  const deletion = useDeleteProduct();
  const publication = useProductStatus();
  const busy = deletion.isPending || publication.isPending;
  return (
    <div>
      <CmsPageHeader title="Produk">
        <Link href="/products" target="_blank" rel="noopener noreferrer" className={cmsButtonClass("outline")}><ExternalLink size={16} />Lihat Halaman</Link>
        <Link href="/cms/products/new" className={cmsButtonClass()}><Plus size={16} />Tambah Baru</Link>
      </CmsPageHeader>
      {deletion.error && <p role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{deletion.error.message}</p>}
      {publication.error && <p role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{publication.error.message}</p>}
      {publication.isPending && <p role="status" className="mb-5 text-sm text-muted">Menyimpan status publikasi…</p>}
      <section className="cms-panel flex flex-col gap-6 py-6">
        <div className="grid gap-1.5 px-6">
          <h2 className="text-lg leading-none font-semibold">Daftar produk</h2>
          <p role="status" className="text-sm text-muted">{query.isPending ? "Memuat konten..." : `${query.data?.total ?? 0} konten tersedia`}{query.isFetching && !query.isPending && " · Memperbarui..."}</p>
          <form className="mt-3 flex flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); setFilters((previous) => ({ ...previous, search: search.trim(), page: 1 })); }}>
            <div className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute top-2.5 left-3 text-muted" />
              <input type="search" aria-label="Cari Produk" placeholder="Cari judul atau ringkasan..." value={search} maxLength={100} onChange={(event) => setSearch(event.target.value)} className="cms-input-icon" />
            </div>
            <div className="w-40"><select aria-label="Filter status" value={filters.status} onChange={(event) => setFilters((previous) => ({ ...previous, status: event.target.value as ProductFilters["status"], page: 1 }))}><option value="">Semua status</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></div>
            <CmsButton variant="outline" type="submit">Cari</CmsButton>
          </form>
        </div>
        <div className="space-y-2 px-6">
          {query.isPending && <PageSkeleton />}
          {query.error && <div role="alert" className="space-y-3 py-4 text-sm text-destructive"><p>{query.error.message}</p><CmsButton variant="outline" onClick={() => query.refetch()}>Coba kembali</CmsButton></div>}
          {query.data?.items.map((item) => (
            <div key={item.id} className="group flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4 transition-all duration-200 hover:border-primary/40 hover:bg-secondary/30">
              <Link href={`/cms/products/${item.id}`} className="min-w-0 flex-1 text-left">
                <div className="flex flex-col gap-1"><span className="line-clamp-2 text-sm font-medium">{item.name}</span><span className="text-xs text-muted">Diedit {formatCmsDate(item.updatedAt)}</span></div>
              </Link>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted">{item.status === "PUBLISHED" ? "Published" : "Draft"}</span>
              <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 max-md:opacity-100">
                <Link href={`/cms/products/${item.id}`} className={cmsButtonClass("ghost", true)} aria-label={`Edit ${item.name}`} title="Edit konten"><Pencil size={16} /></Link>
                {item.status === "PUBLISHED" && <Link href={`/products/${item.slug}`} target="_blank" rel="noopener noreferrer" className={cmsButtonClass("ghost", true)} aria-label={`Lihat ${item.name}`} title="Lihat halaman"><Eye size={16} /></Link>}
                    <CmsButton variant="ghost" icon disabled={busy || query.isPlaceholderData} onClick={() => publication.mutate(item)} title={item.status === "DRAFT" ? "Publikasikan" : "Jadikan draft"} aria-label={item.status === "DRAFT" ? `Publikasikan ${item.name}` : `Jadikan draft ${item.name}`}>
                      {item.status === "DRAFT" ? <Send size={16} /> : <ArchiveRestore size={16} />}
                    </CmsButton>
                <CmsButton variant="ghost" icon disabled={busy || query.isPlaceholderData} aria-label={`Hapus ${item.name}`} title="Hapus konten" className="text-destructive hover:bg-destructive/10" onClick={() => { deletion.reset(); setSelected(item); dialog.current?.showModal(); }}><Trash2 size={16} /></CmsButton>
              </div>
            </div>
          ))}
          {query.data?.items.length === 0 && <p className="py-6 text-center text-sm text-muted">Konten tidak ditemukan.</p>}
        </div>
      </section>
      {query.data && <Pagination label="Halaman koleksi produk" className="mt-6" page={filters.page}
        totalPages={Math.ceil(query.data.total / query.data.pageSize)} disabled={query.isPlaceholderData}
        onPageChange={(page) => setFilters((previous) => ({ ...previous, page }))} />}
      <dialog ref={dialog} aria-labelledby="delete-product-title" onCancel={(event) => { if (deletion.isPending) event.preventDefault(); }} className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md border border-border bg-surface p-8 text-foreground backdrop:bg-black/40">
        <h2 id="delete-product-title" className="text-xl font-medium">Hapus produk?</h2><p className="mt-3 leading-7 text-muted">Produk “{selected?.name}” beserta review akan dihapus. File media tetap tersimpan di library.</p>
        <div className="mt-6 flex gap-3"><button type="button" disabled={deletion.isPending} onClick={() => dialog.current?.close()} className="cms-button cms-button-outline">Batal</button><button type="button" disabled={deletion.isPending || !selected} className="cms-button cms-button-destructive disabled:opacity-50" onClick={async () => {
          if (!selected) return;
          try {
            await deletion.mutateAsync({ id: selected.id, version: selected.version });
            setSelected(null);
            if (query.data?.items.length === 1 && filters.page > 1) setFilters((previous) => ({ ...previous, page: previous.page - 1 }));
          } catch { /* The error is displayed alongside the list. */ }
          dialog.current?.close();
        }}>{deletion.isPending ? "Menghapus…" : "Hapus permanen"}</button></div>
      </dialog>
    </div>
  );
};

export { ProductAdminList };
