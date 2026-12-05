import Link from "next/link";
import { requireAdminSession } from "@/modules/auth";
import { LogoutButton } from "@/modules/auth/client";

const CmsHeader = async () => {
  await requireAdminSession();

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-6 py-6">
        <Link href="/cms" className="mr-auto text-xl font-medium">Produck CMS</Link>
        <nav aria-label="Halaman CMS" className="flex flex-wrap gap-4 text-sm">
          <Link href="/cms/landing-page" className="hover:underline">Landing Page</Link>
          <Link href="/cms/about" className="hover:underline">About</Link>
          <Link href="/cms/contact" className="hover:underline">Contact</Link>
          <Link href="/cms/media" className="hover:underline">Media</Link>
        </nav>
        <LogoutButton />
      </div>
    </header>
  );
};

export { CmsHeader };
