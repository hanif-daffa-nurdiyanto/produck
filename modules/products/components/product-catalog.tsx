"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { ProductFilters, ProductList, PublicProduct } from "../types";
import { productParams } from "../lib/product-api";
import { usePublicProducts } from "../hooks/use-products";

const ProductCatalog = ({ filters, initialData }: { filters: ProductFilters; initialData: ProductList<PublicProduct> }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const query = usePublicProducts(filters, initialData);
  const data = query.data;
  const href = (page: number) => `/products?${productParams({ ...filters, page })}`;

  return (
    <div className="space-y-6">
      <header className="mb-8"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Koleksi kami</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Temukan produk Anda.</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Jelajahi koleksi dan temukan pilihan yang sesuai dengan ruang Anda.</p></header>
      <form key={`${filters.search}:${filters.category}`} className="public-panel flex flex-wrap items-end gap-4 p-5 sm:p-6" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const next = { search: String(form.get("search") || "").trim(), category: String(form.get("category") || ""), page: 1 };
        startTransition(() => router.push(`/products?${productParams(next)}`, { scroll: false }));
      }}>
        <label className="min-w-0 basis-full text-sm font-medium sm:basis-auto sm:flex-1">Cari produk<input name="search" type="search" maxLength={100} defaultValue={filters.search} className="mt-2 block w-full border border-border bg-surface px-4 py-3" /></label>
        <label className="min-w-0 flex-1 text-sm font-medium sm:max-w-52">Kategori<select name="category" defaultValue={filters.category} className="mt-2 block max-w-full border border-border bg-surface px-4 py-3"><option value="">Semua kategori</option>{data.categories.map((category) => <option key={category}>{category}</option>)}{filters.category && !data.categories.includes(filters.category) && <option>{filters.category}</option>}</select></label>
        <button disabled={pending} className={cmsButtonClass()}><Search size={16} aria-hidden="true" />Tampilkan</button>
        {(filters.search || filters.category) && <Link href="/products" className={cmsButtonClass("outline")}>Reset</Link>}
      </form>
      <p role="status" className="text-sm text-muted">{pending || query.isFetching ? "Memperbarui koleksi…" : `${data.total} produk ditemukan`}</p>
      {query.error && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{query.error.message}</p><button type="button" onClick={() => query.refetch()} className="underline">Coba kembali</button></div>}
      {data.items.length === 0 && <div className="public-panel px-6 py-16 text-center"><h2 className="text-xl font-medium">Belum ada produk pada halaman ini.</h2><p className="mt-3 text-muted">Coba pencarian atau kategori lain.</p><Link href="/products" className="mt-4 inline-block underline">Lihat semua produk</Link></div>}
      <div aria-busy={pending || query.isFetching} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((product) => <Link key={product.slug} href={`/products/${product.slug}`} className="public-card group flex min-w-0 flex-col">
          {product.images.length > 0 ? <Image src={`/api/products/${product.slug}/images/${product.images[0].id}`} alt={product.images[0].alt || product.name} width={640} height={480} unoptimized className="aspect-4/3 w-full bg-surface object-cover transition-opacity group-hover:opacity-85" /> : <div className="flex aspect-4/3 items-center justify-center border border-border bg-surface text-sm text-muted">Gambar segera hadir</div>}
          <div className="flex flex-1 flex-col items-start p-5"><span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-primary">{product.category}</span><h2 className="mt-3 text-lg leading-7 font-semibold group-hover:text-primary">{product.name}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{product.summary}</p><span className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-primary">Lihat detail<ArrowUpRight size={16} aria-hidden="true" /></span></div>
        </Link>)}
      </div>
      <Pagination label="Halaman produk" page={filters.page} totalPages={Math.ceil(data.total / data.pageSize)}
        href={href} disabled={pending || query.isPlaceholderData} />
    </div>
  );
};

export { ProductCatalog };
