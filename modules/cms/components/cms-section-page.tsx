import { SiteText } from "@/shared/site/site-text";
import { notFound } from "next/navigation";
import { requireCmsSession } from "@/modules/auth";
import { SiteLink as Link } from "@/shared/site/localized-link";
import { ExternalLink } from "lucide-react";
import { CmsPageHeader } from "@/shared/ui/cms/cms-page-header";
import { cmsButtonClass } from "@/shared/ui/cms/cms-button";

const sections: Record<string, { title: string; href: string }> = {
  "landing-page": { title: "Home", href: "/" },
  about: { title: "Tentang Kami", href: "/about" },
  contact: { title: "Kontak", href: "/contact" },
};

const CmsSectionPage = async ({ params }: { params: Promise<{ section: string }> }) => {
  await requireCmsSession();
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();

  return (
    <>
      <CmsPageHeader title={`Edit ${sections[section].title}`} description={`Kelola konten halaman ${sections[section].title}`}>
        <Link href={sections[section].href} target="_blank" rel="noopener noreferrer" className={cmsButtonClass("outline")}><ExternalLink size={16} /><SiteText text={"Lihat Halaman"} /></Link>
      </CmsPageHeader>
      <section className="cms-panel p-6"><h2 className="text-lg font-semibold"><SiteText text={"Konten halaman"} /></h2><p className="mt-2 text-sm text-muted"><SiteText text={"Editor halaman ini akan disesuaikan dengan kebutuhan proyek Anda."} /></p></section>
    </>
  );
};

export { CmsSectionPage };
