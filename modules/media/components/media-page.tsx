import { requireAdminSession } from "@/modules/auth";
import { MediaLibrary } from "./media-library";

const MediaPage = async () => {
  await requireAdminSession();
  return <MediaLibrary />;
};

export { MediaPage };
