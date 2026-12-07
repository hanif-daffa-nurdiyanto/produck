import "dotenv/config";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { loadDataset } from "./lib/dataset";
import { seedContact } from "./lib/seed-contact";
import { SeedError } from "./lib/seed-error";

const run = async () => {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg.startsWith("--") && arg !== "--check") || args.filter((arg) => !arg.startsWith("--")).length > 1) throw new SeedError("Gunakan bun run seed:contact [directory] [--check].");
  const directory = args.find((arg) => !arg.startsWith("--"));
  const dataset = await loadDataset(directory ? resolve(directory) : fileURLToPath(new URL("../../seed-data/interior/", import.meta.url)));
  if (!dataset.contact) throw new SeedError("Dataset belum memiliki contact.json.");
  console.info(`Kontak valid: 1 pengaturan dan ${dataset.contact.messages.length} pesan demo.`);
  if (args.includes("--check")) return;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new SeedError("Lengkapi DATABASE_URL.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }) });
  try {
    const contact = dataset.contact;
    const result = await database.$transaction((transaction) => seedContact(transaction, contact));
    console.info(`Seed kontak selesai: ${result.settingsCreated} pengaturan dan ${result.messagesCreated} pesan demo dibuat. Data yang sudah ada dipertahankan.`);
  } finally { await database.$disconnect(); }
};

run().catch((error: unknown) => {
  if (error instanceof SeedError) console.error(error.message);
  else console.error("Seed kontak gagal. Periksa dataset, migrasi, dan koneksi database.");
  process.exitCode = 1;
});
