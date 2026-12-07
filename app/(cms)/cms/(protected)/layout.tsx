import { Suspense, type ReactNode } from "react";
import { CmsHeader, CmsMobileFooter } from "@/modules/cms";
import { DevelopmentShortcuts } from "@/modules/development";
import { PageSkeleton } from "@/shared/ui/page-skeleton";

const ProtectedLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-svh flex-col lg:flex-row">
    <Suspense fallback={<aside className="shrink-0 border-r border-border bg-surface lg:w-64"><PageSkeleton /></aside>}><CmsHeader /></Suspense>
    <main className="min-w-0 flex-1 p-5 md:p-8 xl:p-10"><div className="mx-auto max-w-7xl">{children}<CmsMobileFooter /></div></main>
    {process.env.NODE_ENV === "development" && <DevelopmentShortcuts />}
  </div>
);

export { ProtectedLayout as default };
