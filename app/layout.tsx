import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { getSiteSettings } from "@/modules/settings/server/site-settings";
import { SiteSettingsProvider } from "@/shared/site/site-settings-provider";
import { QueryProvider } from "@/shared/providers/query-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const generateMetadata = async (): Promise<Metadata> => {
  const settings = await getSiteSettings();
  return { title: { default: settings.name, template: `%s | ${settings.name}` }, description: settings.language === "en" ? "Products and stories in one place." : "Katalog produk dan cerita dalam satu tempat." };
};

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const settings = await getSiteSettings();
  return (
  <html
    lang={settings.language}
    className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  >
    <body className="min-h-full flex flex-col">
      <SiteSettingsProvider settings={settings}><QueryProvider>{children}</QueryProvider></SiteSettingsProvider>
    </body>
  </html>
  );
};

export { generateMetadata, RootLayout as default };
