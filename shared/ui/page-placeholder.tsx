type PagePlaceholderProps = { title: string; description: string };

const PagePlaceholder = ({ title, description }: PagePlaceholderProps) => (
  <section className="border border-dashed border-border bg-surface p-8 sm:p-12">
    <p className="text-xs font-medium uppercase tracking-widest text-muted">Segera hadir</p>
    <h1 className="mt-4 text-3xl font-medium tracking-tight">{title}</h1>
    <p className="mt-4 max-w-xl leading-7 text-muted">{description}</p>
  </section>
);

export { PagePlaceholder };
