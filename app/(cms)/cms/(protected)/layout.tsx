import { Suspense, type ReactNode } from "react";
import { CmsHeader } from "@/modules/cms";
import { DevelopmentShortcuts } from "@/modules/development";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const ProtectedLayout = ({ children }: { children: ReactNode }) => (
  <>
    <Suspense fallback={<PageSkeleton />}><CmsHeader /></Suspense>
    <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
    {process.env.NODE_ENV === "development" && <DevelopmentShortcuts />}
  </>
);

export { ProtectedLayout as default };
