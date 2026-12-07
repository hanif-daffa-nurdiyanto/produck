import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { PrismaClient } from "../../generated/prisma/client";

const seedAdmin = async () => {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim() || "Administrator";
  const password = process.env.ADMIN_PASSWORD;

  if (!connectionString || !email || !password) {
    throw new Error("Lengkapi DATABASE_URL, ADMIN_EMAIL, dan ADMIN_PASSWORD.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
    throw new Error("ADMIN_EMAIL harus valid dan ADMIN_PASSWORD harus berisi 8–128 karakter.");
  }

  const database = new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }),
  });

  try {
    const existing = await database.user.findUnique({
      where: { email },
      include: { accounts: { where: { providerId: "credential" } } },
    });
    const existingHash = existing?.accounts[0]?.password;
    const unchanged = !!existingHash && await verifyPassword({ hash: existingHash, password });
    const passwordHash = unchanged ? existingHash : await hashPassword(password);

    await database.$transaction(async (transaction) => {
      const user = await transaction.user.upsert({
        where: { email },
        create: { id: randomUUID(), email, name, role: "ADMIN", isActive: true },
        update: { name, role: "ADMIN", isActive: true },
      });
      await transaction.account.upsert({
        where: { providerId_accountId: { providerId: "credential", accountId: user.id } },
        create: {
          id: randomUUID(), userId: user.id, accountId: user.id,
          providerId: "credential", password: passwordHash,
        },
        update: { password: passwordHash },
      });
      if (!unchanged) await transaction.session.deleteMany({ where: { userId: user.id } });
      await transaction.blog.updateMany({ where: { authorId: null }, data: { authorId: user.id } });
    });

    console.info("Akun admin berhasil disinkronkan dari environment.");
  } finally {
    await database.$disconnect();
  }
};

seedAdmin().catch(() => {
  console.error("Sinkronisasi admin gagal. Periksa environment, koneksi database, dan migrasi. Email harus valid; password 8–128 karakter.");
  process.exitCode = 1;
});
