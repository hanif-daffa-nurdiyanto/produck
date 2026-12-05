import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalDatabase = globalThis as unknown as { prisma?: PrismaClient };

const getDatabase = () => {
  if (globalDatabase.prisma) return globalDatabase.prisma;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum dikonfigurasi.");
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 });
  globalDatabase.prisma = new PrismaClient({ adapter });
  return globalDatabase.prisma;
};

export { getDatabase };
