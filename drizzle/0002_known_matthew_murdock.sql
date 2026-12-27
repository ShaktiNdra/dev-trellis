ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'Developer';
--> statement-breakpoint

UPDATE "users" SET "role" = 'Developer' WHERE "role" IS NULL;
--> statement-breakpoint

ALTER TABLE "users" ALTER COLUMN "role" SET NOT NULL;
--> statement-breakpoint

ALTER TABLE "users" ADD COLUMN "linkedin_url" text;