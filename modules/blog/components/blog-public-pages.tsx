import { SiteText } from "@/shared/site/site-text";
import Image from "next/image";
import { SiteLink as Link } from "@/shared/site/localized-link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { notFound } from "next/navigation";
import { RichTextContent } from "@/shared/rich-text/rich-text-content";
import type { BlogList, PublicBlog } from "../types";
import { BlogError, parseBlogFilters } from "../lib/blog-validation";
import { getPublicBlog, listBlogs } from "../server/blog-service";
import { BlogCatalog } from "./blog-catalog";

const BlogsPage = async ({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => {
  const params = new URLSearchParams();
  Object.entries(await searchParams).forEach(([key, value]) => { if (typeof value === "string") params.set(key, value); });
  let filters;
  try { filters = parseBlogFilters(params); }
  catch (error) { if (!(error instanceof BlogError)) throw error; return <div className="space-y-4"><h1 className="text-3xl"><SiteText text={"Pencarian tidak valid"} /></h1><Link href="/blog" className="underline"><SiteText text={"Kembali ke blog"} /></Link></div>; }
  const initialData = await listBlogs(filters) as BlogList<PublicBlog>;
  return <BlogCatalog filters={filters} initialData={initialData} />;
};

const BlogDetailPage = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const article = await getPublicBlog(slug);
  if (!article) notFound();
  return (
    <article className="public-panel mx-auto max-w-4xl space-y-6 p-5 sm:space-y-8 sm:p-10">
      <Link href="/blog" className={cmsButtonClass("ghost")}><ArrowLeft size={16} aria-hidden="true" /><SiteText text={"Kembali ke artikel"} /></Link>
      <header className="space-y-5"><p className="text-xs uppercase tracking-widest text-primary"><SiteText text={"Cerita & inspirasi"} /></p><h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{article.title}</h1>
        {article.publishedAt && <time dateTime={article.publishedAt} className="flex items-center gap-2 text-sm text-muted"><CalendarDays size={16} aria-hidden="true" />{article.publishedAt.slice(0, 10)}</time>}
        {article.author && <p className="text-sm text-muted"><SiteText text={"Oleh "} />{article.author.name}</p>}
        <p className="text-lg leading-8 text-muted">{article.summary}</p>
      </header>
      {article.cover && <Image src={`/api/blog/${article.slug}/images/${article.cover.id}`} alt={article.cover.alt || article.title} width={1200} height={900} unoptimized loading="eager" className="aspect-16/10 w-full rounded-lg object-cover" />}
      <RichTextContent content={article.content} />
    </article>
  );
};

export { BlogsPage, BlogDetailPage };
