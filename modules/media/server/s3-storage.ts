import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { MediaError } from "./media-error";
import type { ObjectStorage } from "./storage-types";

const createS3Storage = (): ObjectStorage => {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !region || !accessKeyId || !secretAccessKey) throw new MediaError("Penyimpanan S3 belum dikonfigurasi.", 503);
  const client = new S3Client({
    region, endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
    credentials: { accessKeyId, secretAccessKey },
  });
  const options = () => ({ abortSignal: AbortSignal.timeout(30_000) });

  return {
    driver: "s3",
    store: async (key, body, contentType) => {
      await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }), options());
    },
    read: async (key) => {
      const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }), options());
      if (!object.Body) throw new MediaError("File tidak ditemukan.", 404);
      return object.Body.transformToWebStream();
    },
    remove: async (key) => {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }), options());
    },
    exists: async (key) => {
      try {
        await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }), options());
        return true;
      } catch (error) {
        if (error && typeof error === "object" && "$metadata" in error && (error.$metadata as { httpStatusCode?: number })?.httpStatusCode === 404) return false;
        throw error;
      }
    },
  };
};

export { createS3Storage };
