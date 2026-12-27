ALTER TABLE "users" ADD COLUMN "role" varchar(100) DEFAULT 'Developer' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "linkedin_url" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "visibility" "user_visibility" DEFAULT 'public' NOT NULL;