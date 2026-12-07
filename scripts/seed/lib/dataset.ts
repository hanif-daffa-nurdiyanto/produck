import { SeedError } from "./seed-error";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { toRichDocument } from "../../../shared/rich-text/document";
import { parseRichText } from "../../../shared/rich-text/validation";
import type { RichDocument } from "../../../shared/rich-text/types";
import { parseProductInput } from "../../../modules/products/lib/product-validation";
import { parseBlogInput } from "../../../modules/blog/lib/blog-validation";
import { parseContactDetails, parseContactMessage } from "../../../modules/contact/lib/contact-validation";
import type { ContactDetails, ContactMessageInput } from "../../../modules/contact/types";
import type { ProductInput } from "../../../modules/products/types";
import type { BlogInput } from "../../../modules/blog/types";

type SeedMedia = { key: string; pexelsId: number; alt: string; photographer: string; sourceUrl: string };
type SeedProduct = ProductInput & { id: string };
type SeedBlog = BlogInput & { id: string };
type SeedReview = { id: string; productId: string; reviewerName: string; rating: number; content: string };
type ContactSeed = { settings: ContactDetails; messages: (ContactMessageInput & { id: string; read: boolean })[] };
type Dataset = { about?: RichDocument; contact?: ContactSeed; namespace: string; media: (SeedMedia & { id: string })[]; products: SeedProduct[]; articles: SeedBlog[]; reviews: SeedReview[] };

const seedId = (namespace: string, kind: string, key: string) => {
  const bytes = createHash("sha256").update(`${namespace}:${kind}:${key}`).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};
const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new SeedError("Entri dataset harus berupa object.");
  return value as Record<string, unknown>;
};
const text = (value: unknown, label: string, max = 500) => {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new SeedError(`${label} tidak valid.`);
  return value.trim();
};
const unique = (values: string[], label: string) => {
  if (new Set(values).size !== values.length) throw new SeedError(`${label} harus unik.`);
};

const loadDataset = async (directory: string): Promise<Dataset> => {
  const read = async (file: string): Promise<unknown> => JSON.parse(await readFile(join(directory, `${file}.json`), "utf8"));
  const list = async (file: string) => {
    const data = await read(file);
    if (!Array.isArray(data)) throw new SeedError(`${file}.json harus berupa array.`);
    return data.map(record);
  };
  const namespace = text(record(await read("dataset")).namespace, "Namespace", 80);
  if (!/^[a-z0-9-]+$/.test(namespace)) throw new SeedError("Namespace hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
  const media = (await list("media")).map((item) => {
    const key = text(item.key, "Key media", 100);
    if (!/^[a-z0-9-]+$/.test(key) || !Number.isSafeInteger(item.pexelsId) || Number(item.pexelsId) < 1) throw new SeedError("Key/ID Pexels tidak valid.");
    const sourceUrl = text(item.sourceUrl, "Sumber foto", 2048);
    const url = new URL(sourceUrl);
    if (url.protocol !== "https:" || url.hostname !== "www.pexels.com" || !url.pathname.startsWith("/photo/")) throw new SeedError("Sumber foto harus halaman foto Pexels HTTPS.");
    return { id: seedId(namespace, "media", key), key, pexelsId: Number(item.pexelsId), alt: text(item.alt, "Alt"), photographer: text(item.photographer, "Fotografer", 160), sourceUrl };
  });
  unique(media.map((item) => item.key), "Key media");
  const findMedia = (key: unknown) => {
    const item = media.find((entry) => entry.key === key);
    if (!item) throw new SeedError("Referensi media tidak ditemukan di media.json.");
    return item;
  };
  const products = (await list("products")).map((item) => {
    if (!Array.isArray(item.images)) throw new SeedError("Images produk harus berupa array key media.");
    const images = item.images.map(findMedia);
    const description = toRichDocument(item.description ?? "");
    for (const photo of images) description.content.push({ type: "paragraph", content: [
      { type: "text", text: `Foto oleh ${photo.photographer} di ` },
      { type: "text", text: "Pexels", marks: [{ type: "link", attrs: { href: photo.sourceUrl } }] },
      { type: "text", text: "." },
    ] });
    const input = parseProductInput({ ...item, description, mediaIds: images.map((photo) => photo.id) });
    return { ...input, id: seedId(namespace, "product", input.slug) };
  });
  const articles = (await list("articles")).map((item) => {
    const cover = findMedia(item.cover);
    // Parse before appending credits so malformed source content cannot be discarded silently.
    const input = parseBlogInput({ ...item, coverId: cover.id });
    input.content.content.push({ type: "paragraph", content: [
      { type: "text", text: `Foto oleh ${cover.photographer} di ` },
      { type: "text", text: "Pexels", marks: [{ type: "link", attrs: { href: cover.sourceUrl } }] },
      { type: "text", text: "." },
    ] });
    const validated = parseBlogInput(input);
    return { ...validated, id: seedId(namespace, "blog", input.slug) };
  });
  unique(products.map((item) => item.slug), "Slug produk");
  unique(articles.map((item) => item.slug), "Slug artikel");
  const reviews = (await list("reviews")).map((item) => {
    const key = text(item.key, "Key review", 100);
    const product = products.find((entry) => entry.slug === item.productSlug);
    if (!product || !Number.isInteger(item.rating) || Number(item.rating) < 1 || Number(item.rating) > 5) throw new SeedError("Referensi produk/rating review tidak valid.");
    return { id: seedId(namespace, "review", key), productId: product.id, reviewerName: text(item.reviewerName, "Nama reviewer", 100), rating: Number(item.rating), content: text(item.content, "Isi review", 2000) };
  });
  unique(reviews.map((item) => item.id), "Key review");
  let contact: ContactSeed | undefined;
  let rawContact: unknown;
  try { rawContact = await read("contact"); }
  catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
  if (rawContact !== undefined) {
    const value = record(rawContact);
    const settings = parseContactDetails(value.settings);
    if (!Array.isArray(value.messages)) throw new SeedError("messages pada contact.json harus berupa array.");
    const messages = value.messages.map((entry) => {
      const item = record(entry);
      const key = text(item.key, "Key pesan kontak", 100);
      if (typeof item.read !== "boolean") throw new SeedError("Status read pesan seed harus boolean.");
      return { ...parseContactMessage(item), id: seedId(namespace, "contact-message", key), read: item.read };
    });
    unique(messages.map((item) => item.id), "Key pesan kontak");
    contact = { settings, messages };
  }
  let about: RichDocument | undefined;
  let rawAbout: unknown;
  try { rawAbout = await read("about"); }
  catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
  if (rawAbout !== undefined) about = parseRichText(record(rawAbout).content);
  return { namespace, media, products, articles, reviews, ...(contact && { contact }), ...(about && { about }) };
};

export { loadDataset };
export type { Dataset, ContactSeed };
