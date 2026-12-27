CREATE TYPE "public"."user_visibility" AS ENUM('public', 'private');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" varchar(100);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "visibility" "user_visibility" DEFAULT 'public' NOT NULL;