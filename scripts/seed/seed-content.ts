import { SeedError } from "./lib/seed-error";
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { loadDataset } from "./lib/dataset";
import { seedMedia } from "./lib/seed-media";
import { seedContact } from "./lib/seed-contact";
import { seedAbout } from "./lib/seed-about";

const seedContent = async () => {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg.startsWith("--") && arg !== "--check") || args.filter((arg) => !arg.startsWith("--")).length > 1) {
    throw new SeedError("Gunakan bun run seed:content [directory] [--check].");
  }
  const directory = args.find((arg) => !arg.startsWith("--"));
  const dataset = await loadDataset(directory ? resolve(directory) : fileURLToPath(new URL("../../seed-data/interior/", import.meta.url)));
  console.info(`Dataset valid: ${dataset.products.length} produk, ${dataset.articles.length} artikel, ${dataset.media.length} foto, ${dataset.reviews.length} review demo.`);
  if (dataset.contact) console.info(`Kontak valid: 1 pengaturan dan ${dataset.contact.messages.length} pesan demo.`);
  if (dataset.about) console.info("Konten tentang valid.");
  if (args.includes("--check")) return;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new SeedError("Lengkapi DATABASE_URL.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }) });
  try {
    // Detect slug ownership conflicts before any database or storage writes.
    const [products, articles] = await Promise.all([
      database.product.findMany({ where: { OR: [{ id: { in: dataset.products.map((item) => item.id) } }, { slug: { in: dataset.products.map((item) => item.slug) } }] }, select: { id: true, slug: true } }),
      database.blog.findMany({ where: { OR: [{ id: { in: dataset.articles.map((item) => item.id) } }, { slug: { in: dataset.articles.map((item) => item.slug) } }] }, select: { id: true, slug: true } }),
    ]);
    for (const [entries, existing] of [[dataset.products, products], [dataset.articles, articles]] as const) {
      if (entries.some((item) => existing.some((row) => row.slug === item.slug && row.id !== item.id))) {
        throw new SeedError("Slug seed sudah dipakai konten lain. Ganti slug pada dataset.");
      }
    }
    let mediaCreated = 0;
    for (const media of dataset.media) {
      console.info(`Menyiapkan foto: ${media.key}`);
      if (await seedMedia(database, media, dataset.namespace)) mediaCreated++;
    }
    const result = await database.$transaction(async (transaction) => {
      if (dataset.media.length > 0) {
        const ready = await transaction.$queryRaw<{ id: string; status: string }[]>(Prisma.sql`
          SELECT id, status FROM media WHERE id IN (${Prisma.join(dataset.media.map((item) => item.id))}) ORDER BY id FOR UPDATE
        `);
        if (ready.length !== dataset.media.length || ready.some((item) => item.status !== "READY")) throw new SeedError("Media seed tidak tersedia.");
      }
      let productCreated = 0;
      let articleCreated = 0;
      let reviewCreated = 0;
      for (const entry of dataset.products) {
        // Skip existing records to preserve edits, publication status, versions, and media links from CMS.
        const { mediaIds, ...data } = entry;
        const exists = await transaction.product.findUnique({ where: { id: entry.id }, select: { id: true } });
        if (exists) continue;
        await transaction.product.create({ data: { ...data, images: { create: mediaIds.map((mediaId, position) => ({ mediaId, position })) } } });
        if (mediaIds.length > 0) await transaction.mediaUsage.createMany({ data: mediaIds.map((mediaId) => ({ mediaId, ownerType: "product", ownerId: entry.id })) });
        productCreated++;
      }
      const author = await transaction.user.findFirst({ where: { role: "ADMIN", isActive: true }, select: { id: true }, orderBy: { createdAt: "asc" } });
      for (const entry of dataset.articles) {
        const exists = await transaction.blog.findUnique({ where: { id: entry.id }, select: { id: true } });
        if (exists) continue;
        await transaction.blog.create({ data: { ...entry, authorId: author?.id || null, publishedAt: entry.status === "PUBLISHED" ? new Date() : null } });
        if (entry.coverId) await transaction.mediaUsage.create({ data: { mediaId: entry.coverId, ownerType: "blog", ownerId: entry.id } });
        articleCreated++;
      }
      for (const entry of dataset.reviews) {
        const exists = await transaction.review.findUnique({ where: { id: entry.id }, select: { id: true } });
        if (exists) continue;
        await transaction.review.create({ data: entry });
        reviewCreated++;
      }
      const contact = dataset.contact ? await seedContact(transaction, dataset.contact) : { settingsCreated: 0, messagesCreated: 0 };
      const aboutCreated = dataset.about ? await seedAbout(transaction, dataset.about) : 0;
      return { productCreated, articleCreated, reviewCreated, ...contact, aboutCreated };
    }, { timeout: 15_000 });
    console.info(`Seed selesai. Dibuat: ${result.productCreated} produk, ${result.articleCreated} artikel, ${result.reviewCreated} review, ${mediaCreated} foto. Entri yang sudah ada dipertahankan.`);
    if (dataset.contact) console.info(`Kontak: ${result.settingsCreated} pengaturan dan ${result.messagesCreated} pesan demo dibuat.`);
    if (dataset.about) console.info(`Tentang: ${result.aboutCreated} halaman dibuat.`);
  } finally { await database.$disconnect(); }
};

seedContent().catch((error: unknown) => {
  // Do not print raw DB/network exceptions: they can contain credentials or signed URLs.
  if (error instanceof SeedError) console.error(error.message);
  else if (error instanceof Error) console.error(`Operasi gagal (${error.name}).`);
  console.error("Seed gagal. Periksa JSON/referensi, konflik slug, migrasi, DATABASE_URL, PEXELS_API_KEY, dan konfigurasi driver storage. Jalankan --check untuk validasi dataset tanpa menulis data.");
  process.exitCode = 1;
});
