"use client";

const RetryError = ({ retry }: { retry: () => void }) => (
  <section role="alert" className="space-y-5 border border-border bg-surface p-8">
    <h1 className="text-2xl font-medium">Halaman belum dapat dimuat.</h1>
    <p className="text-muted">Silakan coba kembali beberapa saat lagi.</p>
    <button type="button" onClick={retry} className="bg-primary px-5 py-3 text-primary-foreground">Coba kembali</button>
  </section>
);

export { RetryError };
