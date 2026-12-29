CREATE TYPE "public"."message_type" AS ENUM('text', 'github_push', 'github_pull_request');--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "type" "message_type" DEFAULT 'text' NOT NULL;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "metadata" jsonb;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "external_event_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "messages_external_event_idx" ON "messages" USING btree ("project_id","external_event_id");