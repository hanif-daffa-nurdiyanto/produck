BEGIN;

-- Preserve every character of existing plain-text descriptions, including line breaks.
ALTER TABLE "product" ADD COLUMN "descriptionRichMigration" JSONB;
UPDATE "product" SET "descriptionRichMigration" = jsonb_build_object(
    'type', 'doc', 'content', jsonb_build_array(
        CASE WHEN "description" = '' THEN jsonb_build_object('type', 'paragraph')
        ELSE jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', "description"))) END
    )
);
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM "product" WHERE COALESCE("descriptionRichMigration" #>> '{content,0,content,0,text}', '') IS DISTINCT FROM "description") THEN
        RAISE EXCEPTION 'Product description conversion did not preserve existing text';
    END IF;
END $$;
ALTER TABLE "product" ALTER COLUMN "descriptionRichMigration" SET NOT NULL;
ALTER TABLE "product" DROP COLUMN "description";
ALTER TABLE "product" RENAME COLUMN "descriptionRichMigration" TO "description";

CREATE TABLE "about_page" (
    "id" TEXT NOT NULL DEFAULT 'about',
    "content" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "about_page_pkey" PRIMARY KEY ("id")
);

COMMIT;
