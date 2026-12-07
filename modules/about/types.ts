import type { RichDocument } from "@/shared/rich-text/types";

type AboutContent = { content: RichDocument; version: number; status: "DRAFT" | "PUBLISHED" };

export type { AboutContent };
