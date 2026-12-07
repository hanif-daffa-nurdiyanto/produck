import { SiteText } from "@/shared/site/site-text";
import { requireCmsSession } from "@/modules/auth";
import { RichTextContent } from "@/shared/rich-text/rich-text-content";
import { hasRichContent } from "@/shared/rich-text/document";
import { getAboutContent } from "../server/about-service";
import { AboutEditor } from "./about-editor";

const AboutPage = async () => {
  const { content, status } = await getAboutContent();
  return (
    <article className="public-panel mx-auto max-w-4xl space-y-8 p-6 sm:p-10">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl"><SiteText text={"Tentang kami"} /></h1>
      {status === "PUBLISHED" && hasRichContent(content) ? <RichTextContent content={content} /> : <p className="text-muted"><SiteText text={"Profil dan cerita kami akan segera hadir."} /></p>}
    </article>
  );
};
const CmsAboutPage = async () => {
  await requireCmsSession();
  return <AboutEditor initialContent={await getAboutContent()} />;
};

export { AboutPage, CmsAboutPage };
