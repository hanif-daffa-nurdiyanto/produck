import { Suspense } from "react";
import { BlogsPage } from "@/modules/blog";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const metadata = { title: "Blog" };
const Page = (props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => (
  <Suspense fallback={<PageSkeleton />}><BlogsPage {...props} /></Suspense>
);

export { metadata, Page as default };
