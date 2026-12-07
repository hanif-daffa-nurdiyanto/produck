import type { Prisma } from "../../../generated/prisma/client";
import type { RichDocument } from "../../../shared/rich-text/types";

const seedAbout = async (transaction: Prisma.TransactionClient, content: RichDocument) => {
  if (await transaction.aboutPage.findUnique({ where: { id: "about" }, select: { id: true } })) return 0;
  await transaction.aboutPage.create({ data: { id: "about", content, status: "PUBLISHED" } });
  return 1;
};

export { seedAbout };
