ALTER TABLE "users" ADD CONSTRAINT "users_email_min_length" CHECK (length("email") >= 3);
