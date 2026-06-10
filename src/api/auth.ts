import * as argon2 from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { jwtError, apiKeyError } from "./errors.js";

export async function hashPassword(password: string) {
  return await argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string) {
  return await argon2.verify(hash, password);
}

export function makeJWT(
  userID: string,
  expiresIn: number,
  secret: string,
): string {
  type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

  const iat = Math.floor(Date.now() / 1000);
  const payload: Payload = {
    iss: "chirpy",
    sub: userID,
    iat,
    exp: iat + expiresIn,
  };

  return jwt.sign(payload, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
  try {
    const payload = jwt.verify(tokenString, secret);

    if (typeof payload === "string" || !payload.sub) {
      throw new Error("Invalid token payload.");
    }

    return payload.sub;
  } catch {
    throw new jwtError("invalid or expired token", 401);
  }
}

export function getBearerToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authorization = req.get("authorization");

  if (!authorization) {
    throw new jwtError("Authorization header is required.", 401);
  }

  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new jwtError(
      "Authorization header must be in Bearer token format.",
      401,
    );
  }

  res.locals.user = { token };

  next();
}

export function makeRefreshToken() {
  return crypto.randomBytes(256).toString("hex");
}

export function getAPIKey(req: Request, res: Response, next: NextFunction) {
  const authorization = req.get("authorization");

  if (!authorization) {
    throw new apiKeyError("Authorization header is required.", 401);
  }

  const [scheme, token] = authorization.split(" ");

  if (scheme !== "ApiKey" || !token) {
    throw new apiKeyError(
      "Authorization header must be in ApiKey token format.",
      401,
    );
  }

  res.locals.apiKey = token;

  next();
}
