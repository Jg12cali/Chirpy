import { defineConfig } from "drizzle-kit";

const dbURL = process.env.DB_URL;

if (!dbURL) {
  throw new Error("DB_URL is required");
}

export default defineConfig({
  schema: "./src/DB/schema.ts",
  out: "./src/DB/migrations",
  dialect: "postgresql",
  dbCredentials: {
  url: dbURL
  },
});






