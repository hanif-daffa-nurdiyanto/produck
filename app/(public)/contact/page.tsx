import { Suspense } from "react";
import { ContactPage } from "@/modules/contact";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const metadata = { title: "Hubungi kami" };
const Page = () => <Suspense fallback={<PageSkeleton />}><ContactPage /></Suspense>;

export { metadata, Page as default };
