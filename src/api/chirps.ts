import type { Request, Response } from "express";
import {
  insertChirp,
  getAllChirps,
  getChirp,
  deleteChirp,
  getChirpsByUserId,
} from "../DB/queries/chirps.js";
import { getUserById } from "../DB/queries/users.js";
import { badInput, unregisteredUser } from "./errors.js";
import { validateJWT } from "./auth.js";
import { config } from "../config.js";

const bannedWords = ["kerfuffle", "sharbert", "fornax"];

const pattern = new RegExp(bannedWords.join("|"), "gi");
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function createChirp(req: Request, res: Response) {
  validateJWT(res.locals.user.token, config.api.secret);

  if (!req.body) {
    throw new badInput("Request body is required.", 400);
  }

  const chirpBody = req.body.chirpBody;
  const userId = req.body.userId;

  if (chirpBody === undefined || chirpBody === null) {
    throw new badInput("Chirp body is required.", 400);
  }

  if (typeof chirpBody !== "string") {
    throw new badInput("Chirp body must be a string.", 400);
  }

  if (userId === undefined || userId === null || userId === "") {
    throw new badInput("User ID is required.", 400);
  }

  if (typeof userId !== "string" || !uuidPattern.test(userId)) {
    throw new badInput("User ID must be a valid UUID.", 400);
  }

  const user = await getUserById(userId);

  if (!user) {
    throw new unregisteredUser(
      "User ID does not belong to a registered user.",
      404,
    );
  } else if (chirpBody.length <= 140) {
    const validatedBody = chirpBody.replace(pattern, (match: string) =>
      "*".repeat(match.length),
    );

    const createdChirp = await insertChirp({ body: validatedBody, userId });

    res.status(201).json(createdChirp);
  } else {
    throw new badInput("Chirp is too long. Max length is 140.", 400);
  }
}

export async function fetchChirps(req: Request, res: Response) {
  const sort = req.query.sort === "desc" ? "desc" : "asc";
  const authorID = req.query.authorID;

  const chirps = authorID
    ? await getChirpsByUserId(authorID as string)
    : await getAllChirps();

  const sortedChirps =
    sort === "asc"
      ? chirps.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      : chirps.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.status(200).json(sortedChirps);
}

export async function fetchChirp(req: Request, res: Response) {
  const chirpId = req.params.chirpId as string;

  if (!uuidPattern.test(chirpId)) {
    throw new badInput("Chirp ID must be a valid UUID.", 400);
  }

  const chirp = await getChirp(chirpId);

  if (!chirp)
    throw new badInput("The chirp you are looking for does not exist.", 404);

  res.status(200).json(chirp);
}

export async function eraseChirp(req: Request, res: Response) {
  const authToken = res.locals.user.token;
  const chirpId = req.params.chirpId as string;
  const userId = validateJWT(authToken, config.api.secret);

  if (!uuidPattern.test(chirpId)) {
    throw new badInput("Chirp ID must be a valid UUID.", 400);
  }

  const result = await deleteChirp(chirpId, userId);

  if (!result)
    throw new badInput(
      "Chirper's may only delete chirps belonging to them. No Chirps belonging to the current user were deleted",
      404,
    );

  res.status(204).send();
}
