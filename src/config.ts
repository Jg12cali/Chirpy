import { loadEnvFile } from "node:process";
import type { MigrationConfig } from "drizzle-orm/migrator";

loadEnvFile();

const dbURL = process.env.DB_URL;

const secret = process.env.SECRET;

if (!dbURL) {
  throw new Error("DB_URL is required");
}

if (!secret) {
  throw new Error("Secret is required");
}

export type APIConfig = {
  fileserverHits: number;
  secret: string;
};

export type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

export type Config = {
  api: APIConfig;
  db: DBConfig;
};

export const config: Config = {
  api: {
    fileserverHits: 0,
    secret,
  },
  db: {
    url: dbURL,
    migrationConfig: {
      migrationsFolder: "./src/DB/migrations",
    },
  },
};
