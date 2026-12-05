import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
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

const metadata: Metadata = {
  title: { default: "Produck", template: "%s | Produck" },
  description: "Katalog produk dan cerita dalam satu tempat.",
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html
    lang="id"
    className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  >
    <body className="min-h-full flex flex-col">
      <QueryProvider>{children}</QueryProvider>
    </body>
  </html>
);

export { metadata, RootLayout as default };
