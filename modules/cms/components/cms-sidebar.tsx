"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, Home, Images, Info, Mail, Package } from "lucide-react";
import { LogoutButton } from "@/modules/auth/client";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { useQuery } from "@tanstack/react-query";

type CmsCounts = { products: number; blog: number; media: number };
const pageLinks = [
  { href: "/cms/landing-page", label: "Home", icon: Home },
  { href: "/cms/about", label: "Tentang Kami", icon: Info },
  { href: "/cms/contact", label: "Kontak", icon: Mail },
];
const collectionLinks = [
  { href: "/cms/products", label: "Produk", icon: Package, count: "products" as const },
  { href: "/cms/blog", label: "Artikel", icon: FileText, count: "blog" as const },
  { href: "/cms/media", label: "Media", icon: Images, count: "media" as const },
];

const CmsSidebar = ({ counts }: { counts: CmsCounts }) => {
  const pathname = usePathname();
  const summary = useQuery({
    queryKey: ["cms", "counts"],
    initialData: counts,
    queryFn: async ({ signal }): Promise<CmsCounts> => {
      const response = await fetch("/api/cms/summary", { signal, cache: "no-store" });
      if (!response.ok) throw new Error("Ringkasan belum dapat dimuat.");
      return response.json();
    },
    retry: false,
  });
  const navigationClass = (href: string) => `flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors ${pathname === href || pathname.startsWith(`${href}/`) ? "bg-secondary text-foreground" : "text-muted hover:bg-accent"}`;
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface p-5 lg:sticky lg:top-0 lg:h-svh lg:w-64 lg:border-r lg:border-b-0">
      <div className="mb-8"><p className="text-xl font-semibold tracking-tight"><Link href="/cms">Produck <span className="text-primary">CMS</span></Link></p><p className="mt-1 text-xs text-muted">Content workspace</p></div>
      <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="CMS">
        <div className="mb-2 hidden px-3 text-xs font-semibold text-muted uppercase lg:block">Pages</div>
        {pageLinks.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={navigationClass(href)} aria-current={active(href) ? "page" : undefined}><Icon size={17} />{label}</Link>)}
        <div className="mt-5 mb-2 hidden px-3 text-xs font-semibold text-muted uppercase lg:block">Collections</div>
        {collectionLinks.map(({ href, label, icon: Icon, count }) => <Link key={href} href={href} className={navigationClass(href)} aria-current={active(href) ? "page" : undefined}><Icon size={17} /><span>{label}</span><span className="ml-auto text-xs opacity-60">{summary.data[count]}</span></Link>)}
      </nav>
      <div className="mt-auto hidden space-y-2 border-t border-border pt-5 lg:block">
        <Link href="/" target="_blank" rel="noopener noreferrer" className={`${cmsButtonClass("ghost")} w-full justify-start`}><ExternalLink size={16} />Lihat situs</Link>
        <LogoutButton />
      </div>
    </aside>
  );
};

export { CmsSidebar };
