import { Suspense } from "react";
import { MediaPage } from "@/modules/media";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const metadata = { title: "Media" };
const Page = () => <Suspense fallback={<PageSkeleton />}><MediaPage /></Suspense>;

export { metadata, Page as default };
