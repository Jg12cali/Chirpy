import express from "express";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { handlerReadiness, handlerLogResponses } from "./api/readiness.js";
import { deleteAllUsers, incrementFileserverHits } from "./api/config.js";
import { displayAdminmetrics } from "./api/admin.js";
import {
  createChirp,
  eraseChirp,
  fetchChirp,
  fetchChirps,
} from "./api/chirps.js";
import { errorHandler } from "./api/errors.js";
import { config } from "./config.js";
import {
  createUsers,
  refresh,
  revoke,
  userLogIn,
  updateUserCredentials,
  polkaWebHookHandler,
} from "./api/users.js";
import { getAPIKey, getBearerToken } from "./api/auth.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);
await migrationClient.end();

const app = express();
const PORT = 8080;

app.use(handlerLogResponses);
app.use(express.json());

app.get("/api/healthz", handlerReadiness);

app.use(
  "/app",
  incrementFileserverHits(config.api),
  express.static("./src/app"),
);

app.get("/admin/metrics", displayAdminmetrics(config.api));

app.post("/admin/reset", deleteAllUsers);

app.post("/api/chirps", getBearerToken, createChirp);

app.get("/api/chirps", fetchChirps);

app.get("/api/chirps/:chirpId", fetchChirp);

app.post("/api/users", createUsers);

app.post("/api/login", userLogIn);

app.post("/api/login/refresh", getBearerToken, refresh);

app.post("/api/revoke", getBearerToken, revoke);

app.put("/api/users", getBearerToken, updateUserCredentials);

app.delete("/api/chirps/:chirpId", getBearerToken, eraseChirp);

app.post("/api/polka/webhooks", getAPIKey, polkaWebHookHandler);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
