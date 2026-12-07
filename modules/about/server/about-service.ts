import "server-only";

import { io } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/shared/lib/prisma";
import { getCmsSession } from "@/modules/auth";
import { EMPTY_DOCUMENT, parseRichText } from "@/shared/rich-text/validation";
import { AboutError } from "../lib/about-validation";
import type { AboutContent } from "../types";

const assertAboutAdmin = async () => {
  if (!await getCmsSession()) throw new AboutError("Session berakhir. Silakan login kembali.", 401);
};
const getAboutContent = async (): Promise<AboutContent> => {
  await io();
  const record = await getDatabase().aboutPage.findUnique({ where: { id: "about" } });
  return record ? { content: parseRichText(record.content), version: record.version, status: record.status } : { content: EMPTY_DOCUMENT, version: 0, status: "DRAFT" };
};
const saveAboutContent = async (input: AboutContent): Promise<AboutContent> => {
  await assertAboutAdmin();
  try {
    const saved = await getDatabase().$transaction(async (transaction) => {
      if (input.version === 0) return transaction.aboutPage.create({ data: { id: "about", content: input.content, status: input.status } });
      const result = await transaction.aboutPage.updateMany({ where: { id: "about", version: input.version }, data: { content: input.content, status: input.status, version: { increment: 1 } } });
      if (result.count !== 1) throw new AboutError("Konten sudah berubah. Muat ulang editor sebelum menyimpan.", 409);
      return transaction.aboutPage.findUniqueOrThrow({ where: { id: "about" } });
    });
    return { content: parseRichText(saved.content), version: saved.version, status: saved.status };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new AboutError("Konten sudah dibuat. Muat ulang editor.", 409);
    throw error;
  }
};

export { assertAboutAdmin, getAboutContent, saveAboutContent };
