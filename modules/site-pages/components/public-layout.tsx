import Link from "next/link";
import type { ReactNode } from "react";
import { DevelopmentShortcuts } from "@/modules/development";

const PublicLayout = ({ children }: { children: ReactNode }) => (
  <div className="public-theme flex min-h-dvh flex-col bg-background text-foreground">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:p-4">Lewati ke konten</a>
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-6">
        <Link href="/" className="text-2xl font-semibold tracking-tight">Produck<span className="text-primary">.</span></Link>
        <nav aria-label="Navigasi utama" className="flex gap-6 text-sm">
          <Link href="/" className="hover:underline">Beranda</Link>
          <Link href="/about" className="hover:underline">Tentang</Link>
          <Link href="/contact" className="hover:underline">Kontak</Link>
        </nav>
      </div>
    </header>
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 sm:py-24">{children}</main>
    <footer className="border-t border-border px-6 py-6 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4">
        <span>Produck.</span>
        <span>Produk dan cerita, dalam satu tempat.</span>
      </div>
    </footer>
    {process.env.NODE_ENV === "development" && <DevelopmentShortcuts />}
  </div>
);

export { PublicLayout };
