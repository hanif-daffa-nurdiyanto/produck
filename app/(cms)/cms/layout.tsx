import type { ReactNode } from "react";

const metadata = { title: "CMS", robots: { index: false, follow: false } };
const CmsLayout = ({ children }: { children: ReactNode }) => (
  <div className="cms-theme min-h-dvh bg-background text-foreground">{children}</div>
);

export { metadata, CmsLayout as default };
