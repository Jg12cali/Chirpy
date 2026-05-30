import type { Request, Response } from "express";
import { createUser, getUserByEmail } from "../DB/queries/users.js";
import type { User } from "../DB/schema.js";
import { badInput } from "./errors.js";
import { hashPassword, checkPasswordHash } from "../auth.js";


export async function createUsers(req: Request, res: Response) {
  const userEmail = req.body.email;
  const userPassword = req.body.password;

  if (!userPassword || !userEmail)
    throw new badInput("Please provide all required fields.", 400);

  const hash = await hashPassword(userPassword);
  const newUser = await createUser({ email: userEmail, hashed_password: hash });

  if (newUser) {
    const { hashed_password, ...userWithoutPassword } = newUser;
    const cleansedUser: Omit<User, "hashed_password"> = userWithoutPassword;

    res.header("Content-Type", "application/json");

    const jsonAnswer = JSON.stringify(cleansedUser);

    res.status(200).send(jsonAnswer);
  } else {
    throw new badInput("Please provide a valid email and password combination.", 400);
  }
}

export async function userLogIn(req: Request, res: Response) {
  const inputEmail = req.body.email;
  const inputPassword = req.body.password;
  const user = await getUserByEmail(inputEmail);

  if (user && await checkPasswordHash(inputPassword, user.hashed_password as string)) {
    const { hashed_password, ...userWithoutPassword } = user;
    const cleansedUser: Omit<User, "hashed_password"> = userWithoutPassword;

    res.header("Content-Type", "application/json");

    const jsonAnswer = JSON.stringify(cleansedUser);

    res.status(200).send(jsonAnswer);
  } else {
    throw new badInput("incorrect email or password.", 401);
  }
}
