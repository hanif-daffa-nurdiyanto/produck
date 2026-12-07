"use client";

import { SiteText } from "@/shared/site/site-text";
import { SiteButton, SiteInput, SiteSelect, SiteDiv } from "@/shared/site/localized-elements";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Check, Palette, Save, Settings } from "lucide-react";
import { CmsButton } from "@/shared/ui/cms/cms-button";
import { CmsPageHeader } from "@/shared/ui/cms/cms-page-header";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { RequestError } from "@/shared/lib/request-error";
import { THEME_PRESETS, type SiteSettings } from "@/shared/site/site-config";
import { useSiteSettings } from "@/shared/site/site-settings-provider";

const SettingsEditor = ({ initialSettings }: { initialSettings: SiteSettings }) => {
  const id = useId();
  const router = useRouter();
  const site = useSiteSettings();
  const [draft, setDraft] = useState(initialSettings);
  const [baseline, setBaseline] = useState(initialSettings);
  const [tab, setTab] = useState("general");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  useUnsavedChanges(dirty);
  const save = useMutation({ mutationFn: async (input: SiteSettings): Promise<SiteSettings> => {
    const response = await fetch("/api/cms/settings", { method: "PATCH", headers: { "Content-Type": "application/json", "X-CMS-Request": "1" }, body: JSON.stringify(input) });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new RequestError(result?.error || "Pengaturan gagal disimpan.", response.status, result?.fields);
    return result;
  } });

  return (
    <form noValidate onSubmit={async (event) => {
      event.preventDefault(); if (!dirty || save.isPending) return; setFields({}); setMessage("");
      try {
        const saved = await save.mutateAsync(draft);
        setDraft(saved); setBaseline(saved); site.update(saved); setMessage("Pengaturan berhasil disimpan."); router.refresh();
      } catch (error) { if (error instanceof RequestError) { setFields(error.fields); setMessage(error.message); } else setMessage("Pengaturan belum tersimpan. Coba kembali."); }
    }}>
      <CmsPageHeader title="Pengaturan situs">{dirty && <CmsButton type="submit" disabled={save.isPending}><Save size={16} aria-hidden="true" /><SiteText text={save.isPending ? "Menyimpan…" : "Simpan perubahan"} /></CmsButton>}</CmsPageHeader>
      <section className="cms-panel max-w-3xl p-6">
        <SiteDiv role="tablist" aria-label="Pengaturan situs" className="mb-6 flex border-b border-border">
          {[{ key: "general", label: "General", icon: Settings }, { key: "appearance", label: "Appearance", icon: Palette }].map(({ key, label, icon: Icon }) => <SiteButton key={key} id={`${id}-${key}-tab`} type="button" role="tab" aria-selected={tab === key} aria-controls={`${id}-${key}-panel`} tabIndex={tab === key ? 0 : -1}
            className={`flex items-center gap-2 border-b-2 ${tab === key ? "border-primary" : "border-transparent text-muted"}`} onClick={() => setTab(key)} onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault(); const next = event.key === "Home" ? "general" : event.key === "End" ? "appearance" : key === "general" ? "appearance" : "general";
              setTab(next); document.getElementById(`${id}-${next}-tab`)?.focus();
            }}><Icon size={16} aria-hidden="true" /><SiteText text={label} /></SiteButton>)}
        </SiteDiv>
        <div role="tabpanel" id={`${id}-general-panel`} aria-labelledby={`${id}-general-tab`} hidden={tab !== "general"} className="space-y-5">
          <div><label htmlFor={`${id}-name`} className="mb-2 block text-sm font-medium"><SiteText text={"Nama website *"} /></label><SiteInput id={`${id}-name`} value={draft.name} maxLength={100} required disabled={save.isPending} onChange={(event) => setDraft((previous) => ({ ...previous, name: event.target.value }))} aria-invalid={!!fields.name} />{fields.name && <p role="alert" className="mt-2 text-sm text-destructive"><SiteText text={fields.name} /></p>}</div>
          <div><label htmlFor={`${id}-language`} className="mb-2 block text-sm font-medium"><SiteText text={"Bahasa"} /></label><SiteSelect id={`${id}-language`} value={draft.language} disabled={save.isPending} onChange={(event) => setDraft((previous) => ({ ...previous, language: event.target.value as SiteSettings["language"] }))}><option value="id"><SiteText text={"Bahasa Indonesia"} /></option><option value="en"><SiteText text={"English"} /></option></SiteSelect><p className="mt-2 text-xs leading-6 text-muted"><SiteText text={"Bahasa antarmuka situs publik dan CMS. Konten editor mengikuti bahasa penulis."} /></p></div>
        </div>
        <div role="tabpanel" id={`${id}-appearance-panel`} aria-labelledby={`${id}-appearance-tab`} hidden={tab !== "appearance"}>
          <h2 className="text-sm font-medium"><SiteText text={"Warna tema"} /></h2><p className="mt-2 text-sm leading-6 text-muted"><SiteText text={"Ubah warna aksen situs dan CMS tanpa mengubah layout."} /></p>
          <SiteDiv role="radiogroup" aria-label="Warna tema" className="mt-5 flex flex-wrap gap-5">
            {THEME_PRESETS.map((preset) => <label key={preset.id} className="flex cursor-pointer flex-col items-center gap-2 text-xs text-muted">
              <span className="relative flex size-12 items-center justify-center"><SiteInput type="radio" name={`${id}-theme`} value={preset.id} checked={draft.theme === preset.id} disabled={save.isPending} onChange={() => setDraft((previous) => ({ ...previous, theme: preset.id }))} className="peer sr-only" aria-label={preset.label} /><span className="flex size-10 items-center justify-center rounded-full border-2 border-surface text-white ring-2 ring-transparent peer-checked:ring-foreground peer-focus-visible:ring-foreground" style={{ background: preset.primary }}>{draft.theme === preset.id && <Check size={18} aria-hidden="true" />}</span></span><SiteText text={preset.label} />
            </label>)}
          </SiteDiv>
        </div>
        {message && <p role={save.isError || Object.keys(fields).length > 0 ? "alert" : "status"} className="mt-6 text-sm"><SiteText text={message} /></p>}
      </section>
    </form>
  );
};

export { SettingsEditor };
