"use client";

import { useSiteSettings } from "@/shared/site/site-settings-provider";
import { translate } from "@/shared/site/translate";
import { SiteText } from "@/shared/site/site-text";
import { SiteButton } from "@/shared/site/localized-elements";
import { useEffect, useId, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, SquareCode, Link2, Undo2, Redo2 } from "lucide-react";
import type { RichDocument } from "./types";
import { safeHref } from "./validation";

const toolbarButtonClass = (active = false) => `inline-flex size-9 shrink-0 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-40 ${active ? "bg-primary text-primary-foreground" : "text-muted hover:bg-secondary hover:text-foreground"}`;

const RichTextEditor = ({ value, onChange, disabled = false, className = "", label = "Isi artikel" }: { value: RichDocument; onChange: (value: RichDocument) => void; disabled?: boolean; className?: string; label?: string }) => {
  const labelId = useId();
  const { settings } = useSiteSettings();
  const [error, setError] = useState("");
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: false, linkOnPaste: false } })],
    content: value,
    immediatelyRender: false,
    editable: !disabled,
    editorProps: { attributes: { class: "rich-text", role: "textbox", "aria-multiline": "true", "aria-labelledby": labelId } },
    onUpdate: ({ editor }) => onChange(editor.getJSON() as RichDocument),
  });
  const selection = useEditorState({ editor, selector: ({ editor }) => ({
    bold: editor?.isActive("bold"), italic: editor?.isActive("italic"), underline: editor?.isActive("underline"),
    strike: editor?.isActive("strike"), heading2: editor?.isActive("heading", { level: 2 }), heading3: editor?.isActive("heading", { level: 3 }),
    bullet: editor?.isActive("bulletList"), ordered: editor?.isActive("orderedList"), quote: editor?.isActive("blockquote"),
    code: editor?.isActive("codeBlock"), link: editor?.isActive("link"),
  }) });
  useEffect(() => { editor?.setEditable(!disabled); }, [disabled, editor]);

  const buttons = editor ? [
    { label: "Tebal", icon: Bold, active: selection?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "Miring", icon: Italic, active: selection?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Garis bawah", icon: Underline, active: selection?.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { label: "Coret", icon: Strikethrough, active: selection?.strike, run: () => editor.chain().focus().toggleStrike().run() },
    { label: "Heading 2", icon: Heading2, active: selection?.heading2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Heading 3", icon: Heading3, active: selection?.heading3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Daftar berpoin", icon: List, active: selection?.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Daftar bernomor", icon: ListOrdered, active: selection?.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Kutipan", icon: Quote, active: selection?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "Blok kode", icon: SquareCode, active: selection?.code, run: () => editor.chain().focus().toggleCodeBlock().run() },
  ] : [];

  return (
    <div className={`flex flex-col ${className}`}>
      <p id={labelId} className="mb-2 text-sm font-medium"><SiteText text={label} /></p>
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
        <div role="group" aria-label="Format artikel" className="flex flex-wrap items-center gap-1 border-b border-border p-2">
          {buttons.map(({ label, icon: Icon, active, run }) => <SiteButton key={label} type="button" disabled={disabled} aria-label={label} title={label} aria-pressed={!!active} onClick={run}
            className={toolbarButtonClass(!!active)}><Icon size={18} aria-hidden="true" /></SiteButton>)}
          <SiteButton type="button" disabled={!editor || disabled} aria-label="Atur tautan" title="Atur tautan" aria-pressed={!!selection?.link} className={toolbarButtonClass(!!selection?.link)} onClick={() => {
            if (!editor) return;
            const input = window.prompt(translate("URL tautan (kosongkan untuk melepas tautan)", settings.language), editor.getAttributes("link").href || "");
            if (input === null) return;
            if (!input.trim()) { setError(""); editor.chain().focus().extendMarkRange("link").unsetLink().run(); return; }
            const href = safeHref(input.trim());
            if (!href) { setError("Gunakan tautan http, https, mailto, tel, atau path internal yang valid."); return; }
            setError(""); editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
          }}><Link2 size={18} aria-hidden="true" /></SiteButton>
          <span aria-hidden="true" className="mx-1 h-5 border-l border-border" />
          <SiteButton type="button" disabled={!editor || disabled} aria-label="Urungkan perubahan" title="Urungkan perubahan" className={toolbarButtonClass()} onClick={() => editor?.chain().focus().undo().run()}><Undo2 size={18} aria-hidden="true" /></SiteButton>
          <SiteButton type="button" disabled={!editor || disabled} aria-label="Ulangi perubahan" title="Ulangi perubahan" className={toolbarButtonClass()} onClick={() => editor?.chain().focus().redo().run()}><Redo2 size={18} aria-hidden="true" /></SiteButton>
        </div>
        {!editor && <p role="status" className="p-4 text-sm text-muted"><SiteText text={"Memuat editor…"} /></p>}
        <EditorContent editor={editor} className="rich-text-editor-content flex flex-1 flex-col" />
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700"><SiteText text={error} /></p>}
    </div>
  );
};

export { RichTextEditor };
