CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'EDITOR');
ALTER TABLE "user" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'EDITOR', ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "blog" ADD COLUMN "authorId" TEXT;
CREATE INDEX "blog_authorId_idx" ON "blog"("authorId");
ALTER TABLE "blog" ADD CONSTRAINT "blog_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "about_page" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT';
-- Existing about content was previously public, so retain its visibility on upgrade.
UPDATE "about_page" SET "status" = 'PUBLISHED';
CREATE TABLE "site_settings" (
  "id" TEXT NOT NULL DEFAULT 'site',
  "name" VARCHAR(100) NOT NULL DEFAULT 'Produck',
  "language" VARCHAR(5) NOT NULL DEFAULT 'id',
  "theme" VARCHAR(20) NOT NULL DEFAULT 'brown',
  "version" INTEGER NOT NULL DEFAULT 1,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);
