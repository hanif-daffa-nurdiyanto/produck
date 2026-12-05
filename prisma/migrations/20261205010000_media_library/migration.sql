-- CreateEnum
CREATE TYPE "MediaStatus" AS ENUM ('UPLOADING', 'READY', 'DELETING');

-- CreateTable
CREATE TABLE "media" (
    "id" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "alt" VARCHAR(500) NOT NULL DEFAULT '',
    "status" "MediaStatus" NOT NULL DEFAULT 'UPLOADING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_usage" (
    "id" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "ownerType" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,

    CONSTRAINT "media_usage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "media_objectKey_key" ON "media"("objectKey");

-- CreateIndex
CREATE INDEX "media_createdAt_id_idx" ON "media"("createdAt", "id");

-- CreateIndex
CREATE INDEX "media_usage_ownerType_ownerId_idx" ON "media_usage"("ownerType", "ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "media_usage_mediaId_ownerType_ownerId_key" ON "media_usage"("mediaId", "ownerType", "ownerId");

-- AddForeignKey
ALTER TABLE "media_usage" ADD CONSTRAINT "media_usage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
