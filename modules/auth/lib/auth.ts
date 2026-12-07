import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getDatabase } from "@/shared/lib/prisma";

const createAuth = () => {
  if (!process.env.BETTER_AUTH_URL || !process.env.BETTER_AUTH_SECRET) {
    throw new Error("BETTER_AUTH_URL dan BETTER_AUTH_SECRET harus dikonfigurasi.");
  }
  return betterAuth({
    appName: "Produck",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(getDatabase(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true, disableSignUp: true },
    session: { expiresIn: 8 * 60 * 60, updateAge: 60 * 60 },
    rateLimit: { enabled: true, storage: "database" },
    databaseHooks: {
      session: { create: { before: async (session) => {
        const user = await getDatabase().user.findUnique({ where: { id: session.userId }, select: { isActive: true } });
        if (!user?.isActive) return false;
        return { data: session };
      } } },
    },
  });
};

let auth: ReturnType<typeof createAuth> | undefined;

const getAuth = () => {
  auth ??= createAuth();
  return auth;
};

export { getAuth };
