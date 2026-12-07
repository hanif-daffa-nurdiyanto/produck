"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, FilePenLine, Send } from "lucide-react";
import { CmsButton, cmsButtonClass } from "@/shared/ui/cms/cms-button";
import { CmsPageHeader } from "@/shared/ui/cms/cms-page-header";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { MediaPicker } from "@/modules/media/client";
import type { Product, ProductImage, ProductInput } from "../types";
import { parseProductInput, ProductError } from "../lib/product-validation";
import { ProductRequestError } from "../lib/product-api";
import { useSaveProduct } from "../hooks/use-products";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";

const fromProduct = (product?: Product): ProductInput => ({
  name: product?.name || "", slug: product?.slug || "", summary: product?.summary || "",
  description: product?.description || "", category: product?.category || "", status: product?.status || "DRAFT",
  mediaIds: product?.images.map((image) => image.id) || [], ...(product && { version: product.version }),
});

const ProductForm = ({ product }: { product?: Product }) => {
  const router = useRouter();
  const instanceId = useId();
  const fieldId = (key: string) => `${instanceId}-${key}`;
  const [baseline, setBaseline] = useState(() => fromProduct(product));
  const [draft, setDraft] = useState(() => fromProduct(product));
  const [images, setImages] = useState<ProductImage[]>(product?.images || []);
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [tab, setTab] = useState("content");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const savedId = product?.id;
  const save = useSaveProduct(savedId);
  const payload = { ...draft, mediaIds: images.map((image) => image.id) };
  const dirty = JSON.stringify(payload) !== JSON.stringify(baseline);
  useUnsavedChanges(dirty);

  const change = (key: keyof ProductInput, value: string) => {
    setMessage("");
    setFields((previous) => ({ ...previous, [key]: "" }));
    setDraft((previous) => ({ ...previous, [key]: value }));
  };
  const moveImage = (index: number, direction: number) => setImages((previous) => {
    const result = [...previous];
    [result[index], result[index + direction]] = [result[index + direction], result[index]];
    return result;
  });

  const saveProductWithStatus = async (status: ProductInput["status"]) => {
    if (save.isPending || (status === "DRAFT" && !dirty)) return;
    setFields({}); setMessage("");
    try {
      const input = parseProductInput({ ...payload, status }, !!savedId);
      const saved = await save.mutateAsync(input);
      if (!savedId) {
        setDraft(fromProduct()); setBaseline(fromProduct()); setImages([]); setSlugTouched(false); setMessage(""); save.reset();
        router.replace(`/cms/products/${saved.id}`);
        return;
      }
      setDraft(fromProduct(saved)); setBaseline(fromProduct(saved)); setImages(saved.images);
      setMessage(status === "PUBLISHED" ? "Produk berhasil dipublikasikan." : "Draft berhasil disimpan.");
    } catch (error) {
      if (error instanceof ProductError || error instanceof ProductRequestError) {
        setFields(error.fields); setMessage(error.message);
        if (error.fields.name || error.fields.slug || error.fields.description) setTab("content");
        if (error.fields.mediaIds) setTab("media");
      } else { setMessage("Produk gagal disimpan. Silakan coba kembali."); }
    }
  };

  return (
    <form noValidate className="cms-editor" onSubmit={(event) => {
      event.preventDefault();
      void saveProductWithStatus("DRAFT");
    }}>
      <CmsPageHeader title={savedId ? "Edit Produk" : "Tambah Produk"} backHref="/cms/products">
        <span className="rounded-md bg-secondary px-2 py-1 text-xs text-muted">{baseline.status === "PUBLISHED" ? "Published" : "Draft"}</span>
        {savedId && baseline.status === "PUBLISHED" ? <Link href={`/products/${baseline.slug}`} target="_blank" rel="noopener noreferrer" className={cmsButtonClass("outline")}><ExternalLink size={16} />Lihat Detail</Link> : <CmsButton variant="outline" disabled><ExternalLink size={16} />Lihat Detail</CmsButton>}
        {dirty && <CmsButton type="submit" variant="outline" disabled={save.isPending}><FilePenLine size={16} />{save.isPending && save.variables?.status === "DRAFT" ? "Saving draft..." : "Save as Draft"}</CmsButton>}
        <CmsButton disabled={save.isPending || (!dirty && baseline.status === "PUBLISHED")} onClick={() => void saveProductWithStatus("PUBLISHED")}><Send size={16} />{save.isPending && save.variables?.status === "PUBLISHED" ? "Publishing..." : "Publish"}</CmsButton>
      </CmsPageHeader>
      {(message || (save.error instanceof ProductRequestError && save.error.status === 409)) && <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {message && <p role={save.isError || Object.values(fields).some(Boolean) ? "alert" : "status"} className="text-sm">{message}</p>}
        {save.error instanceof ProductRequestError && save.error.status === 409 && <button type="button" onClick={() => window.location.reload()} className="text-sm underline">Muat ulang editor</button>}
      </div>}
      <div className="cms-editor-grid grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="cms-panel min-w-0 p-6">
          <div role="tablist" aria-label="Bagian editor produk" className="mb-6 flex gap-4 border-b border-border">
            {[{ id: "content", label: "Konten" }, { id: "media", label: `Galeri (${images.length})` }].map(({ id, label }) => (
              <button key={id} id={fieldId(`tab-${id}`)} role="tab" type="button" aria-selected={tab === id} aria-controls={fieldId(`panel-${id}`)} tabIndex={tab === id ? 0 : -1}
                onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? "content" : event.key === "End" ? "media" : tab === "content" ? "media" : "content";
                  setTab(next); document.getElementById(fieldId(`tab-${next}`))?.focus();
                }}
                onClick={() => setTab(id)} className={`border-b-2 px-3 py-3 text-sm ${tab === id ? "border-primary" : "border-transparent text-muted"}`}>{label}</button>
            ))}
          </div>
          <div id={fieldId("panel-content")} role="tabpanel" aria-labelledby={fieldId("tab-content")} hidden={tab !== "content"} className="space-y-5">
            {([{ key: "name", label: "Nama produk", max: 160 }, { key: "slug", label: "Slug", max: 160 }] as const).map(({ key, label, max }) => (
              <div key={key}>
                <label htmlFor={fieldId(key)} className="mb-2 block text-sm leading-none font-medium">{label} *</label>
                <input id={fieldId(key)} value={draft[key]} maxLength={max} required disabled={save.isPending} aria-invalid={!!fields[key]}
                  aria-describedby={fields[key] ? fieldId(`error-${key}`) : undefined}
                  className="w-full border border-border bg-background px-4 py-3" onChange={(event) => {
                    const value = event.target.value;
                    change(key, value);
                    if (key === "slug") setSlugTouched(true);
                    if (key === "name" && !slugTouched) setDraft((previous) => ({ ...previous, slug: value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/, "") }));
                  }} />
                {fields[key] && <p id={fieldId(`error-${key}`)} className="mt-2 text-sm text-destructive">{fields[key]}</p>}
              </div>
            ))}
            <div>
              <label htmlFor={fieldId("description")} className="mb-2 block text-sm leading-none font-medium">Deskripsi</label>
              <textarea id={fieldId("description")} rows={10} maxLength={20_000} value={draft.description} disabled={save.isPending}
                onChange={(event) => change("description", event.target.value)} aria-invalid={!!fields.description}
                aria-describedby={fields.description ? fieldId("error-description") : undefined} className="w-full border border-border bg-background px-4 py-3" />
              {fields.description && <p id={fieldId("error-description")} className="mt-2 text-sm text-destructive">{fields.description}</p>}
            </div>
          </div>
          <div id={fieldId("panel-media")} role="tabpanel" aria-labelledby={fieldId("tab-media")} hidden={tab !== "media"}>
            <p className="mb-4 text-sm text-muted">Gambar pertama menjadi cover. Pilih maksimal 12 gambar.</p>
            <MediaPicker disabled={save.isPending || images.length >= 12} onSelect={(media) => setImages((previous) => previous.some((item) => item.id === media.id) ? previous : [...previous, { id: media.id, name: media.name, alt: media.alt }])} />
            {fields.mediaIds && <p role="alert" className="mt-3 text-sm text-destructive">{fields.mediaIds}</p>}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {images.map((image, index) => (
                <div key={image.id} className="min-w-0 border border-border p-3">
                  <Image src={`/api/media/${image.id}/content`} alt={image.alt} width={400} height={300} unoptimized className="aspect-4/3 w-full object-cover" />
                  <p className="mt-2 truncate text-sm">{index + 1}. {image.name}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm">
                    <button type="button" disabled={index === 0 || save.isPending} onClick={() => moveImage(index, -1)} className="underline disabled:opacity-40" aria-label={`Majukan ${image.name}`}>Maju</button>
                    <button type="button" disabled={index === images.length - 1 || save.isPending} onClick={() => moveImage(index, 1)} className="underline disabled:opacity-40" aria-label={`Mundurkan ${image.name}`}>Mundur</button>
                    <button type="button" disabled={save.isPending} onClick={() => setImages((previous) => previous.filter((item) => item.id !== image.id))} className="text-destructive underline">Lepaskan</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <aside className="cms-panel space-y-4 p-6 lg:sticky lg:top-24" aria-labelledby={fieldId("category-label")}>
          <label id={fieldId("category-label")} htmlFor={fieldId("category")} className="block text-sm font-semibold">Kategori *</label>
          <input id={fieldId("category")} value={draft.category} maxLength={100} required disabled={save.isPending}
            onChange={(event) => change("category", event.target.value)} aria-invalid={!!fields.category}
            aria-describedby={fields.category ? fieldId("error-category") : undefined} placeholder="Kategori produk" />
          {fields.category && <p id={fieldId("error-category")} className="text-sm text-destructive">{fields.category}</p>}
        </aside>
      </div>
    </form>
  );
};

export { ProductForm };
