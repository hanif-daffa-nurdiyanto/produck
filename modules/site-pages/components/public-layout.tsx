import { SiteText } from "@/shared/site/site-text";
import { getSiteSettings } from "@/modules/settings/server/site-settings";
import { SiteLink as Link } from "@/shared/site/localized-link";
import { Suspense, type ReactNode } from "react";
import { DevelopmentShortcuts } from "@/modules/development";
import { PublicNavigation } from "./public-navigation";
import { PublicNavigationLinks } from "./public-navigation-links";

const PublicLayout = async ({ children }: { children: ReactNode }) => {
  const settings = await getSiteSettings();
  return (
  <div className="public-theme flex min-h-dvh flex-col bg-background text-foreground">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:bg-surface focus:p-4"><SiteText text={"Lewati ke konten"} /></a>
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="text-2xl font-semibold tracking-tight">{settings.name}<span className="text-primary">.</span></Link>
        <Suspense fallback={<PublicNavigationLinks />}><PublicNavigation /></Suspense>
      </div>
    </header>
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    <footer className="border-t border-border bg-surface px-4 py-6 text-sm text-muted sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4">
        <span>{settings.name}.</span>
        <span><SiteText text={"Produk dan cerita, dalam satu tempat."} /></span>
      </div>
    </footer>
    {process.env.NODE_ENV === "development" && <DevelopmentShortcuts />}
  </div>
  );
};

export { PublicLayout };
