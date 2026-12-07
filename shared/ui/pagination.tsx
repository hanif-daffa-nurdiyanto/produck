import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { paginationItems } from "@/shared/lib/pagination";

type PaginationProps = {
  page: number;
  totalPages: number;
  label?: string;
  disabled?: boolean;
  className?: string;
} & (
  { href: (page: number) => string; onPageChange?: never; scroll?: boolean }
  | { href?: never; onPageChange: (page: number) => void; scroll?: never }
);

const Pagination = ({ page, totalPages, label = "Navigasi halaman", disabled = false, className = "", href, onPageChange, scroll = false }: PaginationProps) => {
  const total = Math.max(1, Math.floor(totalPages));
  const baseClass = "inline-flex size-7 shrink-0 items-center justify-center rounded-md border text-sm font-medium transition-colors sm:size-9";
  const controlClass = `${baseClass} border-input bg-surface hover:bg-accent`;
  const control = (target: number, content: ReactNode, name: string, unavailable = false) => {
    if (disabled || unavailable) return <span aria-disabled="true" aria-label={name} className={`${controlClass} pointer-events-none opacity-40`}>{content}</span>;
    if (href) return <Link href={href(target)} scroll={scroll} aria-label={name} className={controlClass}>{content}</Link>;
    return <button type="button" aria-label={name} className={controlClass} onClick={() => onPageChange?.(target)}>{content}</button>;
  };

  return (
    <nav aria-label={label} aria-busy={disabled} className={`flex justify-center ${className}`}>
      <ul className="flex items-center gap-0.5 sm:gap-1">
        <li>{control(Math.max(1, Math.min(total, page - 1)), <ChevronLeft size={16} aria-hidden="true" />, "Halaman sebelumnya", page <= 1)}</li>
        {paginationItems(page, total).map((item) => (
          <li key={item}>
            {typeof item === "number"
              ? item === page
                ? <span aria-current="page" aria-label={`Halaman ${item}, saat ini`} className={`${baseClass} border-primary bg-primary text-primary-foreground`}>{item}</span>
                : control(item, item, `Ke halaman ${item}`)
              : <span className="inline-flex size-7 items-center justify-center text-muted sm:size-9" aria-label="Halaman lainnya">…</span>}
          </li>
        ))}
        <li>{control(page + 1, <ChevronRight size={16} aria-hidden="true" />, "Halaman berikutnya", page >= total)}</li>
      </ul>
    </nav>
  );
};

export { Pagination };
