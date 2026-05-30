import express, { response } from "express";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { Request, Response } from "express";
import { handlerReadiness, handlerLogResponses } from "./api/readiness.js";
import { deleteAllUsers, incrementFileserverHits, resetMetrics  } from  "./api/config.js";
import { displayAdminmetrics } from "./api/admin.js";
import { createChirp, fetchChirp, fetchChirps } from "./api/chirps.js";
import { errorHandeler } from "./api/errors.js";
import { config } from "./config.js";
import { createUsers, userLogIn} from "./api/users.js"


const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);
await migrationClient.end();

const app = express();

const PORT = 8080;

app.use(handlerLogResponses);

app.use(express.json());

app.get("/api/healthz", handlerReadiness);

app.use("/app", incrementFileserverHits(config.api), express.static("./src/app"));

app.get("/admin/metrics", displayAdminmetrics(config.api));

app.post("/admin/reset", deleteAllUsers);

app.post("/api/chirps", createChirp);

app.post("/api/users", createUsers);

app.get("/api/chirps", fetchChirps);

app.get("/api/chirps/:chirpId", fetchChirp);

app.post("/api/login", userLogIn);

app.use(errorHandeler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
