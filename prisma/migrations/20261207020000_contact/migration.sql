CREATE TABLE "contact_settings" (
    "id" TEXT NOT NULL DEFAULT 'contact',
    "email" VARCHAR(254) NOT NULL DEFAULT '',
    "phone" VARCHAR(40) NOT NULL DEFAULT '',
    "address" VARCHAR(1000) NOT NULL DEFAULT '',
    "mapEmbedUrl" VARCHAR(8192) NOT NULL DEFAULT '',
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "contact_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "contact_message" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "company" VARCHAR(160) NOT NULL DEFAULT '',
    "email" VARCHAR(254) NOT NULL,
    "message" VARCHAR(5000) NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "contact_message_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "contact_message_createdAt_id_idx" ON "contact_message"("createdAt", "id");
CREATE INDEX "contact_message_readAt_createdAt_idx" ON "contact_message"("readAt", "createdAt");
