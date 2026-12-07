import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { notFound } from "next/navigation";
import type { ProductList, PublicProduct } from "../types";
import { parseProductFilters, ProductError } from "../lib/product-validation";
import { getPublicProduct, listProducts } from "../server/product-service";
import { ProductCatalog } from "./product-catalog";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const toSearchParams = (value: Awaited<SearchParams>) => {
  const result = new URLSearchParams();
  Object.entries(value).forEach(([key, item]) => { if (typeof item === "string") result.set(key, item); });
  return result;
};

const ProductsPage = async ({ searchParams }: { searchParams: SearchParams }) => {
  let filters;
  try { filters = parseProductFilters(toSearchParams(await searchParams)); }
  catch (error) {
    if (!(error instanceof ProductError)) throw error;
    return <div className="space-y-4"><h1 className="text-3xl">Pencarian tidak valid</h1><Link href="/products" className="underline">Kembali ke katalog</Link></div>;
  }
  const initialData = await listProducts(filters) as ProductList<PublicProduct>;
  return <ProductCatalog filters={filters} initialData={initialData} />;
};

const ProductDetailPage = async ({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: SearchParams }) => {
  const { slug } = await params;
  const search = await searchParams;
  const page = Number(typeof search.reviewPage === "string" ? search.reviewPage : 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100_000) notFound();
  const product = await getPublicProduct(slug, page);
  if (!product) notFound();
  return (
    <article className="space-y-8">
      <Link href="/products" className={cmsButtonClass("ghost")}><ArrowLeft size={16} aria-hidden="true" />Kembali ke katalog</Link>
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="space-y-4">{product.images.map((image, index) => <Image key={image.id} src={`/api/products/${product.slug}/images/${image.id}`} alt={image.alt || product.name} width={1000} height={750} unoptimized loading={index === 0 ? "eager" : "lazy"} className="aspect-4/3 w-full rounded-xl border border-border bg-surface object-cover" />)}{product.images.length === 0 && <div className="public-panel flex aspect-4/3 items-center justify-center text-muted">Gambar segera hadir</div>}</div>
        <div className="public-panel min-w-0 space-y-5 p-6 sm:p-8"><p className="inline-flex rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary">{product.category}</p><h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{product.name}</h1><p className="leading-7 text-muted">{product.summary}</p><div className="border-t border-border pt-5 text-sm leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">{product.description}</div></div>
      </div>
      <section aria-labelledby={`reviews-${slug}`} className="public-panel p-6 sm:p-8">
        <h2 id={`reviews-${slug}`} className="text-xl font-semibold">Review ({product.reviewTotal})</h2>
        {product.averageRating !== null && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Star size={16} className="fill-primary text-primary" aria-hidden="true" />Rating rata-rata {product.averageRating.toFixed(1)} dari 5</p>}
        {product.reviews.length === 0 && <p className="mt-6 text-muted">Belum ada review pada halaman ini.</p>}
        <div className="mt-6 grid gap-4">{product.reviews.map((review) => <div key={review.id} className="rounded-lg border border-border bg-background p-5"><div className="flex flex-wrap justify-between gap-3"><h3 className="font-medium">{review.reviewerName}</h3><span className="text-sm text-primary">{review.rating}/5</span></div><p className="mt-3 text-sm leading-7 whitespace-pre-wrap text-muted">{review.content}</p><p className="mt-4 text-xs text-muted">{review.createdAt.slice(0, 10)}</p></div>)}</div>
        <Pagination label="Halaman review" className="mt-6" page={page} totalPages={Math.ceil(product.reviewTotal / 10)}
          href={(next) => `/products/${slug}?reviewPage=${next}#reviews-${slug}`} scroll />
      </section>
    </article>
  );
};

export { ProductsPage, ProductDetailPage };
