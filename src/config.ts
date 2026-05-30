import { loadEnvFile } from "node:process";
import type { MigrationConfig } from "drizzle-orm/migrator";

loadEnvFile();

const dbURL = process.env.DB_URL;

if (!dbURL) {
  throw new Error("DB_URL is required");
}

export type APIConfig = {
  fileserverHits: number;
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
  },
  db: {
    url: dbURL,
    migrationConfig: {
      migrationsFolder: "./src/DB/migrations",
    },
  },
};
