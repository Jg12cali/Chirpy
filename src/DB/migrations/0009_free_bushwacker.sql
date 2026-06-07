ALTER TABLE "users" DROP CONSTRAINT "users_email_min_length";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_min_length" CHECK (length("users"."email") >= 5);