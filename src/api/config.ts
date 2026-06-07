import type { Request, Response, NextFunction } from "express";
import type { APIConfig } from "../config.js";
import { users } from "../DB/schema.js";
import { db } from "../DB/index.js";
import { config } from "../config.js";
import { nonSafeEnviornment } from "./errors.js";

export function incrementFileserverHits(configOb: APIConfig) {
  return function (req: Request, res: Response, next: NextFunction) {
    configOb.fileserverHits++;
    next();
  };
}

export function writeMetrics(configOb: APIConfig) {
  return function (req: Request, res: Response, next: NextFunction) {
    res.send(`Hits: ${configOb.fileserverHits}`);
    next();
  };
}

export function resetMetrics(configOb: APIConfig) {
  return function (req: Request, res: Response, next: NextFunction) {
    configOb.fileserverHits = 0;
    res.send();
    next();
  };
}

export async function deleteAllUsers(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const envi = process.env.PLATFORM;

  if (envi !== "dev") {
    throw new nonSafeEnviornment(
      "Environment is not set to dev. Unable to complete request.",
      403,
    );
  }

  await db.delete(users);

  res.status(200).send("Users deleted");
}
