import Link from "next/link";
import { ArrowRight, BookOpen, Package } from "lucide-react";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";

const HomePage = () => (
  <div className="space-y-6">
    <section className="public-panel px-6 py-12 sm:p-12 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Selamat datang di Produck</p>
      <h1 className="mt-5 max-w-3xl text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">Tempat produk<br />bertemu cerita.</h1>
      <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">Temukan pilihan produk dan inspirasi untuk ruang yang lebih nyaman. Jelajahi koleksi, kenali detailnya, dan temukan ide untuk hunian Anda.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/products" className={cmsButtonClass()}>Jelajahi produk<ArrowRight size={16} aria-hidden="true" /></Link>
        <Link href="/blog" className={cmsButtonClass("outline")}>Baca artikel</Link>
      </div>
    </section>
    <div className="grid gap-6 sm:grid-cols-2">
      <Link href="/products" className="public-card group p-6 sm:p-8"><Package size={24} className="text-primary" aria-hidden="true" /><h2 className="mt-5 text-xl font-semibold">Koleksi produk</h2><p className="mt-2 leading-7 text-muted">Cari produk berdasarkan kebutuhan dan kategori, lengkap dengan galeri serta ulasan.</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">Lihat koleksi<ArrowRight size={16} aria-hidden="true" /></span></Link>
      <Link href="/blog" className="public-card group p-6 sm:p-8"><BookOpen size={24} className="text-primary" aria-hidden="true" /><h2 className="mt-5 text-xl font-semibold">Cerita & inspirasi</h2><p className="mt-2 leading-7 text-muted">Baca panduan dan ide penataan ruang untuk membantu mewujudkan suasana yang Anda inginkan.</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">Jelajahi artikel<ArrowRight size={16} aria-hidden="true" /></span></Link>
    </div>
  </div>
);

export { HomePage };
