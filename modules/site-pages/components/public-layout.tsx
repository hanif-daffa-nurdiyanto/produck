import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DevelopmentShortcuts } from "@/modules/development";
import { PublicNavigation } from "./public-navigation";
import { PublicNavigationLinks } from "./public-navigation-links";

const PublicLayout = ({ children }: { children: ReactNode }) => (
  <div className="public-theme flex min-h-dvh flex-col bg-background text-foreground">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:bg-surface focus:p-4">Lewati ke konten</a>
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="text-2xl font-semibold tracking-tight">Produck<span className="text-primary">.</span></Link>
        <Suspense fallback={<PublicNavigationLinks />}><PublicNavigation /></Suspense>
      </div>
    </header>
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    <footer className="border-t border-border bg-surface px-4 py-6 text-sm text-muted sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4">
        <span>Produck.</span>
        <span>Produk dan cerita, dalam satu tempat.</span>
      </div>
    </footer>
    {process.env.NODE_ENV === "development" && <DevelopmentShortcuts />}
  </div>
);

export { PublicLayout };
