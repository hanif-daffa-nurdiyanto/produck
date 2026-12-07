import type { Prisma } from "../../../generated/prisma/client";
import type { ContactSeed } from "./dataset";

const seedContact = async (transaction: Prisma.TransactionClient, contact: ContactSeed) => {
  let settingsCreated = 0;
  let messagesCreated = 0;
  const existing = await transaction.contactSettings.findUnique({ where: { id: "contact" } });
  if (!existing) {
    await transaction.contactSettings.create({ data: { id: "contact", ...contact.settings } });
    settingsCreated = 1;
  }
  for (const item of contact.messages) {
    if (await transaction.contactMessage.findUnique({ where: { id: item.id }, select: { id: true } })) continue;
    const { read, ...data } = item;
    await transaction.contactMessage.create({ data: { ...data, readAt: read ? new Date() : null } });
    messagesCreated++;
  }
  return { settingsCreated, messagesCreated };
};

export { seedContact };
