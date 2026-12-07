import type { CSSProperties } from "react";

type SiteSettings = { name: string; language: "id" | "en"; theme: string; version: number };
const DEFAULT_SITE: SiteSettings = { name: "Produck", language: "id", theme: "brown", version: 0 };
const THEME_PRESETS = [
  { id: "brown", label: "Cokelat", primary: "#805231", secondary: "#f1ece7", accent: "#eee6de", ring: "#a47d60" },
  { id: "blue", label: "Biru", primary: "#1d4ed8", secondary: "#eff6ff", accent: "#dbeafe", ring: "#60a5fa" },
  { id: "green", label: "Hijau", primary: "#166534", secondary: "#f0fdf4", accent: "#dcfce7", ring: "#4ade80" },
  { id: "purple", label: "Ungu", primary: "#7e22ce", secondary: "#faf5ff", accent: "#f3e8ff", ring: "#c084fc" },
  { id: "orange", label: "Oranye", primary: "#9a3412", secondary: "#fff7ed", accent: "#ffedd5", ring: "#fb923c" },
];
const siteThemeStyle = (theme: string): CSSProperties => {
  const preset = THEME_PRESETS.find((item) => item.id === theme) || THEME_PRESETS[0];
  return { "--brand-primary": preset.primary, "--brand-secondary": preset.secondary, "--brand-accent": preset.accent, "--brand-ring": preset.ring } as CSSProperties;
};

export { DEFAULT_SITE, THEME_PRESETS, siteThemeStyle };
export type { SiteSettings };
