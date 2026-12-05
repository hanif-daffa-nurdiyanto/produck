import { notFound } from "next/navigation";
import { requireAdminSession } from "@/modules/auth";
import { PagePlaceholder } from "@/shared/ui/page-placeholder";

const sections: Record<string, string> = {
  "landing-page": "Landing Page",
  about: "About",
  contact: "Contact",
};

const CmsSectionPage = async ({ params }: { params: Promise<{ section: string }> }) => {
  await requireAdminSession();
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();

  return (
    <PagePlaceholder title={sections[section]}
      description="Editor halaman ini akan disesuaikan dengan kebutuhan proyek Anda." />
  );
};

export { CmsSectionPage };
