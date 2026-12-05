import Link from "next/link";

const HomePage = () => (
  <section className="max-w-3xl py-8 sm:py-16">
    <p className="text-xs font-medium uppercase tracking-[0.25em] text-primary">Selamat datang di Produck</p>
    <h1 className="mt-6 text-5xl leading-[1.1] font-medium tracking-tight sm:text-7xl">Tempat produk<br />bertemu cerita.</h1>
    <p className="mt-8 max-w-lg text-lg leading-8 text-muted">Kami sedang menyiapkan koleksi dan cerita untuk Anda. Kenali kami lebih dekat sambil menantikan hal baru.</p>
    <Link href="/about" className="mt-10 inline-flex items-center gap-8 bg-primary px-6 py-4 text-sm text-primary-foreground">
      Tentang kami <span aria-hidden="true">↗</span>
    </Link>
  </section>
);

export { HomePage };
