"use client";

import { SiteOutput } from "@/shared/site/localized-elements";
import { SiteText } from "@/shared/site/site-text";
import { useId, useState } from "react";
import { CreditCard, Minus, Plus, ShoppingCart } from "lucide-react";
import { CmsButton } from "@/shared/ui/cms/cms-button";
import type { PublicProduct } from "../types";

const ProductPurchasePanel = ({ name, category, summary }: Pick<PublicProduct, "name" | "category" | "summary">) => {
  const id = useId();
  const [quantity, setQuantity] = useState(1);

  return (
    <aside className="public-panel min-w-0 space-y-6 p-6 sm:p-8 lg:sticky lg:top-8" aria-label="Informasi dan pembelian produk">
      <div className="space-y-4">
        <span className="inline-flex rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary">{category}</span>
        <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{name}</h1>
        {summary && <p className="text-sm leading-7 text-muted">{summary}</p>}
      </div>
      <div className="border-t border-border pt-6">
        <p className="text-sm text-muted"><SiteText text={"Harga"} /></p>
        <p className="mt-1 font-medium"><SiteText text={"Harga belum tersedia"} /></p>
      </div>
      <div>
        <p id={`${id}-quantity`} className="mb-3 text-sm font-medium"><SiteText text={"Jumlah"} /></p>
        <div role="group" aria-labelledby={`${id}-quantity`} className="inline-flex items-center rounded-md border border-input bg-background">
          <CmsButton variant="ghost" icon aria-label="Kurangi jumlah" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={16} aria-hidden="true" /></CmsButton>
          <SiteOutput aria-live="polite" aria-label="Jumlah produk" className="min-w-12 px-2 text-center text-sm font-medium tabular-nums">{quantity}</SiteOutput>
          <CmsButton variant="ghost" icon aria-label="Tambah jumlah" disabled={quantity >= 99} onClick={() => setQuantity((value) => Math.min(99, value + 1))}><Plus size={16} aria-hidden="true" /></CmsButton>
        </div>
      </div>
      <div className="space-y-3">
        <CmsButton variant="outline" disabled aria-describedby={`${id}-notice`} className="w-full"><ShoppingCart size={17} aria-hidden="true" /><SiteText text={"Tambah ke keranjang"} /></CmsButton>
        <CmsButton disabled aria-describedby={`${id}-notice`} className="w-full"><CreditCard size={17} aria-hidden="true" /><SiteText text={"Checkout"} /></CmsButton>
        <p id={`${id}-notice`} className="text-center text-xs leading-6 text-muted"><SiteText text={"Fitur keranjang dan checkout segera tersedia."} /></p>
      </div>
    </aside>
  );
};

export { ProductPurchasePanel };
