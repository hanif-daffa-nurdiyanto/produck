import { PagePlaceholder } from "@/shared/ui/page-placeholder";

type InformationPageProps = { page: "about" | "contact" };

const InformationPage = ({ page }: InformationPageProps) => (
  <PagePlaceholder
    title={page === "about" ? "Tentang kami" : "Hubungi kami"}
    description={page === "about"
      ? "Profil dan cerita kami akan segera hadir di sini."
      : "Informasi kontak kami akan segera tersedia di halaman ini."}
  />
);

export { InformationPage };
