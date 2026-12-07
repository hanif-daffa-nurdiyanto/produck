"use client";

import { SiteText } from "@/shared/site/site-text";
import { SiteButton } from "@/shared/site/localized-elements";
import Image from "next/image";
import { SiteLink as Link } from "@/shared/site/localized-link";
import { ArrowUpRight } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { CatalogSearch } from "@/shared/ui/catalog-search";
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
      <header className="mb-8"><p className="text-xs font-semibold uppercase tracking-widest text-primary"><SiteText text={"Koleksi kami"} /></p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"><SiteText text={"Temukan produk Anda."} /></h1><p className="mt-3 max-w-2xl leading-7 text-muted"><SiteText text={"Jelajahi koleksi dan temukan pilihan yang sesuai dengan ruang Anda."} /></p></header>
      <CatalogSearch key={`${filters.search}:${filters.category}`} label="Cari produk" search={filters.search} pending={pending}
        filter={{ label: "Kategori", value: filters.category, options: data.categories }}
        onApply={(search, category) => startTransition(() => router.push(`/products?${productParams({ ...filters, search, category, page: 1 })}`, { scroll: false }))} />
      <p role="status" className="text-sm text-muted"><SiteText text={pending || query.isFetching ? "Memperbarui koleksi…" : `${data.total} produk ditemukan`} /></p>
      {query.error && <div role="alert" className="space-y-3 text-sm text-destructive"><p><SiteText text={query.error.message} /></p><SiteButton type="button" onClick={() => query.refetch()} className="underline"><SiteText text={"Coba kembali"} /></SiteButton></div>}
      {data.items.length === 0 && <div className="public-panel px-6 py-16 text-center"><h2 className="text-xl font-medium"><SiteText text={"Belum ada produk pada halaman ini."} /></h2><p className="mt-3 text-muted"><SiteText text={"Coba pencarian atau kategori lain."} /></p><Link href="/products" className="mt-4 inline-block underline"><SiteText text={"Lihat semua produk"} /></Link></div>}
      <div aria-busy={pending || query.isFetching} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((product) => <Link key={product.slug} href={`/products/${product.slug}`} className="public-card group flex min-w-0 flex-col">
          {product.images.length > 0 ? <Image src={`/api/products/${product.slug}/images/${product.images[0].id}`} alt={product.images[0].alt || product.name} width={640} height={480} unoptimized className="aspect-4/3 w-full bg-surface object-cover transition-opacity group-hover:opacity-85" /> : <div className="flex aspect-4/3 items-center justify-center border border-border bg-surface text-sm text-muted"><SiteText text={"Gambar segera hadir"} /></div>}
          <div className="flex flex-1 flex-col items-start p-5"><span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-primary">{product.category}</span><h2 className="mt-3 text-lg leading-7 font-semibold group-hover:text-primary">{product.name}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{product.summary}</p><span className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-primary"><SiteText text={"Lihat detail"} /><ArrowUpRight size={16} aria-hidden="true" /></span></div>
        </Link>)}
      </div>
      <Pagination label="Halaman produk" page={filters.page} totalPages={Math.ceil(data.total / data.pageSize)}
        href={href} disabled={pending || query.isPlaceholderData} />
    </div>
  );
};

export { ProductCatalog };
