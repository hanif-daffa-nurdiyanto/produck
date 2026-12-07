import { requireAdminSession } from "@/modules/auth";
import { getDatabase } from "@/shared/lib/prisma";
import { CmsSidebar } from "./cms-sidebar";

const CmsHeader = async () => {
  await requireAdminSession();
  const database = getDatabase();
  const [products, blog, media] = await Promise.all([database.product.count(), database.blog.count(), database.media.count()]);
  return <CmsSidebar counts={{ products, blog, media }} />;
};

export { CmsHeader };
