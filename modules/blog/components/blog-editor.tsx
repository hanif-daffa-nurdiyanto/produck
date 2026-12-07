"use client";

import Link from "next/link";
import { PageSkeleton } from "@/shared/ui/page-skeleton";
import { useAdminBlog } from "../hooks/use-blog";
import { BlogForm } from "./blog-form";

const BlogEditor = ({ id }: { id: string }) => {
  const query = useAdminBlog(id);
  return <>
    {query.isPending && <PageSkeleton />}
    {query.error && <div role="alert" className="space-y-4"><p>{query.error.message}</p><Link href="/cms/blog" className="underline">Kembali ke blog</Link></div>}
    {query.data && <BlogForm key={id} blog={query.data} />}
  </>;
};

export { BlogEditor };
