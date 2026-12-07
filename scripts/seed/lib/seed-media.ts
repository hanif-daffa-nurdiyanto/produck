import { SeedError } from "./seed-error";
import { fileTypeFromBuffer } from "file-type";
import type { PrismaClient } from "../../../generated/prisma/client";
import { MAX_MEDIA_SIZE, MEDIA_MIME_TYPES } from "../../../modules/media/constants";
import { getStorage, objectExists, storeObject } from "../../../modules/media/server/object-storage";
import type { Dataset } from "./dataset";

const seedMedia = async (database: PrismaClient, media: Dataset["media"][number], namespace: string) => {
  const existing = await database.media.findUnique({ where: { id: media.id } });
  if (existing?.status === "READY" && await objectExists(existing.objectKey)) return false;
  if (existing?.status === "DELETING") throw new SeedError("Media seed sedang dihapus. Selesaikan penghapusannya sebelum mengulang seed.");
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) throw new SeedError("Lengkapi PEXELS_API_KEY untuk mengunduh foto seed.");
  const storage = getStorage();
  const photoResponse = await fetch(`https://api.pexels.com/v1/photos/${media.pexelsId}`, {
    headers: { Authorization: apiKey }, signal: AbortSignal.timeout(15_000), redirect: "error",
  });
  if (!photoResponse.ok) throw new SeedError(`Pexels mengembalikan HTTP ${photoResponse.status}.`);
  const photo = await photoResponse.json();
  if (photo.id !== media.pexelsId || typeof photo.src?.large2x !== "string") throw new SeedError("Metadata foto Pexels tidak valid.");
  const url = new URL(photo.src.large2x);
  if (url.protocol !== "https:" || url.hostname !== "images.pexels.com") throw new SeedError("Host gambar Pexels tidak valid.");
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: "error" });
  if (!response.ok || !response.body) throw new SeedError(`Unduhan foto gagal (HTTP ${response.status}).`);
  if (Number(response.headers.get("content-length")) > MAX_MEDIA_SIZE) {
    await response.body.cancel();
    throw new SeedError("Ukuran foto melewati 10 MB.");
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = response.body.getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_MEDIA_SIZE) {
        await reader.cancel();
        throw new SeedError("Ukuran foto melewati 10 MB.");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const body = Buffer.concat(chunks);
  const detected = await fileTypeFromBuffer(body);
  if (!detected || !MEDIA_MIME_TYPES.includes(detected.mime)) throw new SeedError("Foto bukan format gambar yang didukung.");
  const objectKey = `seed/${namespace}/${media.id}.${detected.ext}`;
  const data = { objectKey, name: `${media.key}-pexels-${media.pexelsId}.${detected.ext}`, mimeType: detected.mime, size, alt: media.alt };
  if (existing && existing.objectKey !== objectKey) throw new SeedError("Object key seed tidak cocok dengan media yang sudah ada.");
  // Persist UPLOADING first: interrupted writes remain traceable and retryable.
  await database.media.upsert({ where: { id: media.id }, create: { id: media.id, ...data }, update: { ...data, status: "UPLOADING" } });
  try {
    await storeObject(objectKey, body, detected.mime);
  } catch (error) {
    if (storage.driver === "local") throw new SeedError("Penyimpanan lokal gagal. Periksa CMS_STORAGE_LOCAL_PATH, izin folder, dan ruang disk; metadata UPLOADING dapat dilanjutkan saat seed diulang.");
    if (error instanceof Error && /certificate has expired|CERT_HAS_EXPIRED/i.test(error.message)) {
      throw new SeedError("Upload S3 gagal: sertifikat TLS endpoint kedaluwarsa. Perbarui sertifikat atau gunakan endpoint HTTPS yang valid, lalu ulangi seed.");
    }
    throw new SeedError("Upload S3 gagal. Periksa endpoint HTTPS, akses bucket, dan konfigurasi storage; metadata UPLOADING dipertahankan agar dapat diulang.");
  }
  await database.media.update({ where: { id: media.id }, data: { status: "READY" } });
  return true;
};

export { seedMedia };
