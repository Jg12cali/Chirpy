ALTER TABLE "refresh_tokens" ALTER COLUMN "expires_at" SET DEFAULT now() + interval '60 days';--> statement-breakpoint
ALTER TABLE "refresh_tokens" ALTER COLUMN "revoked_at" SET DEFAULT null;