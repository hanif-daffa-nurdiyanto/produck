-- Before role-based CMS access, only the environment administrator was authorized.
-- Keep older non-admin accounts disabled until an Admin explicitly activates them.
UPDATE "user" SET "isActive" = false
WHERE role = 'EDITOR' AND "createdAt" < (
  SELECT started_at FROM "_prisma_migrations"
  WHERE migration_name = '20261207040000_users_author_site_settings'
  ORDER BY started_at DESC LIMIT 1
);

DELETE FROM "session" USING "user"
WHERE "session"."userId" = "user".id AND "user".role = 'EDITOR' AND "user"."isActive" = false
AND "user"."createdAt" < (
  SELECT started_at FROM "_prisma_migrations"
  WHERE migration_name = '20261207040000_users_author_site_settings'
  ORDER BY started_at DESC LIMIT 1
);
