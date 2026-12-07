import { Suspense } from "react";
import { ProductDetailPage } from "@/modules/products";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const metadata = { title: "Detail produk" };
const Page = (props: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) => (
  <Suspense fallback={<PageSkeleton />}><ProductDetailPage {...props} /></Suspense>
);

export { metadata, Page as default };
