"use client";

import { SiteText } from "@/shared/site/site-text";
import { SiteButton, SiteNav } from "@/shared/site/localized-elements";
import { SiteLink as Link } from "@/shared/site/localized-link";
import { useId, useRef, useState } from "react";

const availableFeatures = [
  { label: "Beranda", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "CMS", href: "/cms" },
  { label: "Media", href: "/cms/media" },
  { label: "Produk", href: "/products" },
  { label: "CMS Produk", href: "/cms/products" },
  { label: "Blog", href: "/blog" },
  { label: "CMS Blog", href: "/cms/blog" },
  { label: "CMS Kontak", href: "/cms/contact" },
  { label: "CMS Tentang", href: "/cms/about" },
];

const pendingFeatures = ["Editor CMS Landing Page"];

const DevelopmentShortcuts = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [feature, setFeature] = useState("");

  const showNotice = (label: string) => {
    setFeature(label);
    dialog.current?.showModal();
  };

  return (
    <>
      <details className="fixed right-4 bottom-4 z-40 max-w-[calc(100vw-2rem)] border border-border bg-surface text-foreground shadow-lg">
        <summary className="px-4 py-3 text-sm font-medium"><SiteText text={"Development · pintasan fitur"} /></summary>
        <SiteNav aria-label="Pintasan development" className="flex max-h-64 max-w-sm flex-wrap gap-2 overflow-auto border-t border-border p-4">
          {availableFeatures.map(({ label, href }) => (
            <Link key={href} href={href} className="border border-border px-3 py-2 text-sm hover:bg-background"><SiteText text={label} /></Link>
          ))}
          {pendingFeatures.map((label) => (
            <SiteButton key={label} type="button" onClick={() => showNotice(label)}
              className="border border-dashed border-border px-3 py-2 text-sm text-muted"><SiteText text={label} /></SiteButton>
          ))}
        </SiteNav>
      </details>
      <dialog ref={dialog} aria-labelledby={titleId}
        className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md border border-border bg-surface p-8 text-foreground backdrop:bg-black/40">
        <h2 id={titleId} className="text-xl font-medium">{feature}<SiteText text={" belum tersedia"} /></h2>
        <p className="mt-3 leading-7 text-muted"><SiteText text={"Fitur ini masih dalam pengembangan."} /></p>
        <form method="dialog" className="mt-6">
          <SiteButton className="bg-primary px-5 py-3 text-primary-foreground"><SiteText text={"Tutup"} /></SiteButton>
        </form>
      </dialog>
    </>
  );
};

export { DevelopmentShortcuts };
