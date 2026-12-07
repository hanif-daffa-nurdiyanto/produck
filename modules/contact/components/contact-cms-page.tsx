import { requireAdminSession } from "@/modules/auth";
import { getContactSettings } from "../server/contact-service";
import { ContactCmsEditor } from "./contact-cms-editor";

const ContactCmsPage = async () => {
  await requireAdminSession();
  return <ContactCmsEditor initialSettings={await getContactSettings()} />;
};

export { ContactCmsPage };
