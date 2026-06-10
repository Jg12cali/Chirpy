import type { Request, Response } from "express";
import {
  createUser,
  getUserByEmail,
  updateUserCreds,
  updateChirpyRedStatus,
} from "../DB/queries/users.js";
import type { User } from "../DB/schema.js";
import { badInput } from "./errors.js";
import {
  checkPasswordHash,
  hashPassword,
  makeJWT,
  makeRefreshToken,
  validateJWT,
} from "./auth.js";
import { config } from "../config.js";
import {
  getToken,
  insertToken,
  revokeToken,
} from "../DB/queries/refresh_tokens.js";
import { MIN_EMAIL_LENGTH, MIN_PASSWORD_LENGTH } from "../DB/schema.js";

type CleansedUser = Omit<User, "hashed_password" | "is_chirpy_red"> & {
  isChirpyRed: boolean;
};
type LoginUserResponse = CleansedUser & {
  authToken: string;
  refreshToken: string;
};

function cleanseUser(user: User): CleansedUser {
  const { hashed_password, is_chirpy_red, ...userWithoutPrivateFields } = user;

  return {
    ...userWithoutPrivateFields,
    isChirpyRed: is_chirpy_red ?? false,
  };
}

export async function createUsers(req: Request, res: Response) {
  if (!req.body) {
    throw new badInput("Request body is required.", 400);
  }

  const userEmail = req.body.email;
  const userPassword = req.body.password;

  if (!userEmail) {
    throw new badInput("Email is required.", 400);
  }

  if (userEmail.length < MIN_EMAIL_LENGTH) {
    throw new badInput(
      `Email must be at least ${MIN_EMAIL_LENGTH} characters.`,
      400,
    );
  }

  if (!userPassword) {
    throw new badInput("Password is required.", 400);
  }

  if (userPassword.length < MIN_PASSWORD_LENGTH) {
    throw new badInput(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      400,
    );
  }

  const hash = await hashPassword(userPassword);
  const newUser = await createUser({ email: userEmail, hashed_password: hash });

  if (!newUser) {
    throw new badInput("A user with that email already exists.", 409);
  }

  res.status(200).json(cleanseUser(newUser));
}

export async function userLogIn(req: Request, res: Response) {
  if (!req.body) {
    throw new badInput("Request body is required.", 400);
  }

  const inputEmail = req.body.email;
  const inputPassword = req.body.password;

  if (!inputEmail) {
    throw new badInput("Email is required.", 400);
  }

  if (!inputPassword) {
    throw new badInput("Password is required.", 400);
  }

  const user = await getUserByEmail(inputEmail);

  if (
    !user ||
    !(await checkPasswordHash(inputPassword, user.hashed_password as string))
  ) {
    throw new badInput("Incorrect email or password.", 401);
  }

  const authToken = makeJWT(user.id, 3600, config.api.secret);
  const refreshToken = makeRefreshToken();

  await insertToken({ userId: user.id, token: refreshToken });

  const cleansedUser: LoginUserResponse = {
    ...cleanseUser(user),
    authToken,
    refreshToken,
  };

  res.status(200).json(cleansedUser);
}

export async function refresh(req: Request, res: Response) {
  const refreshTokenRow = await getToken(res.locals.user.token);

  if (
    !refreshTokenRow ||
    refreshTokenRow.revoked_at ||
    refreshTokenRow.expires_at <= new Date()
  ) {
    throw new badInput(
      "Please login once again to continue your session.",
      401,
    );
  }

  const token = makeJWT(refreshTokenRow.userId, 3600, config.api.secret);

  res.status(200).json({ token });
}

export async function revoke(req: Request, res: Response) {
  const revokedToken = await revokeToken(res.locals.user.token);

  if (!revokedToken) throw new badInput("Invalid token input", 404);

  res.status(204).send();
}

export async function updateUserCredentials(req: Request, res: Response) {
  if (!req.body) {
    throw new badInput("Request body is required.", 400);
  }

  const newEmail = req.body.email;
  const newPassword = req.body.password;
  const authToken = res.locals.user.token;

  if (!newEmail || !newPassword || !authToken)
    throw new badInput("Please provide all required fields", 404);

  if (newEmail.length < MIN_EMAIL_LENGTH) {
    throw new badInput(
      `Email must be at least ${MIN_EMAIL_LENGTH} characters.`,
      400,
    );
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new badInput(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      400,
    );
  }

  const userID = validateJWT(authToken, config.api.secret);

  const hash = await hashPassword(newPassword);

  const updatedUserWithPassword = await updateUserCreds({
    email: newEmail,
    id: userID,
    hashed_password: hash,
  });

  if (!updatedUserWithPassword) {
    throw new badInput("User not found.", 404);
  }

  res.status(200).json(cleanseUser(updatedUserWithPassword));
}

export async function polkaWebHookHandler(req: Request, res: Response) {
  if (res.locals.apiKey !== config.api.polkaKey) {
    throw new badInput("Invalid API key.", 401);
  }

  if (!req.body) {
    throw new badInput("Request body is required.", 400);
  }

  const { event, data } = req.body;

  if (!event) {
    throw new badInput("Event property is required.", 400);
  } else if (event !== "user.upgraded") {
    res.status(204).send();
  } else if (!data) {
    throw new badInput("Data property is required.", 400);
  } else if (!data.userId) {
    throw new badInput("User ID property is required.", 400);
  } else {
    const updatedUser = await updateChirpyRedStatus(data.userId);

    if (!updatedUser) {
      throw new badInput("The provided user does not exist.", 404);
    }

    res.status(204).send();
  }
}
