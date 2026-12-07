import { Suspense } from "react";
import { ProductsPage } from "@/modules/products";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const metadata = { title: "Produk" };
const Page = (props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => (
  <Suspense fallback={<PageSkeleton />}><ProductsPage {...props} /></Suspense>
);

export { metadata, Page as default };
