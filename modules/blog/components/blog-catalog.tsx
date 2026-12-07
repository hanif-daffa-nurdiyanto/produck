"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { usePublicBlogs } from "../hooks/use-blog";
import { blogParams } from "../lib/blog-api";
import type { BlogFilters, BlogList, PublicBlog } from "../types";

const BlogCatalog = ({ filters, initialData }: { filters: BlogFilters; initialData: BlogList<PublicBlog> }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const query = usePublicBlogs(filters, initialData);
  const data = query.data;
  const href = (page: number) => `/blog?${blogParams({ ...filters, page })}`;
  return (
    <div className="space-y-6">
      <header className="mb-8"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Cerita & inspirasi</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Artikel & inspirasi</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Ide, panduan, dan cerita untuk menghadirkan suasana baru di ruang Anda.</p></header>
      <form key={filters.search} className="public-panel flex flex-wrap items-end gap-3 p-5 sm:p-6" onSubmit={(event) => {
        event.preventDefault(); const form = new FormData(event.currentTarget);
        startTransition(() => router.push(`/blog?${blogParams({ search: String(form.get("search") || "").trim(), page: 1 })}`, { scroll: false }));
      }}>
        <label className="min-w-0 flex-1 text-sm font-medium">Cari artikel<input name="search" type="search" maxLength={100} defaultValue={filters.search} className="mt-2 block w-full border border-border bg-surface px-4 py-3" /></label>
        <button disabled={pending} className={cmsButtonClass()}><Search size={16} aria-hidden="true" />Cari</button>
      </form>
      {filters.search.length > 0 && <Link href="/blog" className={cmsButtonClass("outline")}>Reset pencarian</Link>}
      <p role="status" className="text-sm text-muted">{pending || query.isFetching ? "Memperbarui artikel…" : `${data.total} artikel`}</p>
      {query.error && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{query.error.message}</p><button type="button" onClick={() => query.refetch()} className="underline">Coba kembali</button></div>}
      {data.items.length === 0 && <div className="public-panel space-y-4 p-12 text-center"><p className="text-muted">Belum ada artikel pada halaman ini.</p><Link href="/blog" className="underline">Lihat semua artikel</Link></div>}
      <div aria-busy={pending || query.isFetching} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((article) => <Link key={article.slug} href={`/blog/${article.slug}`} className="public-card group flex min-w-0 flex-col">
          {article.cover ? <Image src={`/api/blog/${article.slug}/images/${article.cover.id}`} alt={article.cover.alt || article.title} width={640} height={480} unoptimized className="aspect-4/3 w-full object-cover transition-opacity group-hover:opacity-85" /> : <div className="flex aspect-4/3 items-center justify-center border border-border bg-surface text-sm text-muted">Cerita & inspirasi</div>}
          <div className="flex flex-1 flex-col p-5">{article.publishedAt && <time dateTime={article.publishedAt} className="block text-xs text-muted">{article.publishedAt.slice(0, 10)}</time>}
          <h2 className="mt-3 text-lg leading-7 font-semibold group-hover:text-primary">{article.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{article.summary}</p><span className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-primary">Baca artikel<ArrowUpRight size={16} aria-hidden="true" /></span></div>
        </Link>)}
      </div>
      <Pagination label="Halaman artikel" page={filters.page} totalPages={Math.ceil(data.total / data.pageSize)}
        href={href} disabled={pending || query.isPlaceholderData} />
    </div>
  );
};

export { BlogCatalog };
