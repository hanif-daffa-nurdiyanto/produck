import Link from "next/link";
import { LogoutButton } from "@/modules/auth/client";

const CmsMobileFooter = () => (
  <div className="mt-8 flex items-center gap-3 lg:hidden">
    <Link href="/" target="_blank" rel="noopener noreferrer" className="text-sm text-primary">Lihat situs</Link>
    <LogoutButton />
  </div>
);

export { CmsMobileFooter };
