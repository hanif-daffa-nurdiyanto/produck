import "server-only";

import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { MediaError } from "./media-error";

let storage: { client: S3Client; bucket: string } | undefined;

const getStorage = () => {
  if (storage) return storage;
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !region || !accessKeyId || !secretAccessKey) {
    throw new MediaError("Penyimpanan media belum dikonfigurasi.", 503);
  }
  storage = {
    bucket,
    client: new S3Client({
      region,
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
  return storage;
};

const storeObject = async (key: string, body: Buffer, contentType: string) => {
  const { client, bucket } = getStorage();
  await client.send(new PutObjectCommand({
    Bucket: bucket, Key: key, Body: body, ContentType: contentType,
  }), { abortSignal: AbortSignal.timeout(30_000) });
};

const removeObject = async (key: string) => {
  const { client, bucket } = getStorage();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }), {
    abortSignal: AbortSignal.timeout(30_000),
  });
};

const readObject = async (key: string) => {
  const { client, bucket } = getStorage();
  return client.send(new GetObjectCommand({ Bucket: bucket, Key: key }), {
    abortSignal: AbortSignal.timeout(30_000),
  });
};

export { getStorage, storeObject, removeObject, readObject };
