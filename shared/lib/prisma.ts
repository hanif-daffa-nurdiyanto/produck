import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalDatabase = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaConstructor?: typeof PrismaClient;
};

const getDatabase = () => {
  if (globalDatabase.prisma && globalDatabase.prismaConstructor === PrismaClient) return globalDatabase.prisma;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum dikonfigurasi.");
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 });
  const previous = globalDatabase.prisma;
  globalDatabase.prisma = new PrismaClient({ adapter });
  globalDatabase.prismaConstructor = PrismaClient;
  // Generated code can change during development while globalThis survives HMR.
  if (previous) void previous.$disconnect().catch(() => undefined);
  return globalDatabase.prisma;
};

export { getDatabase };
