import { db } from "../index.js";
import { NewUser, User, users } from "../schema.js";
import { eq } from "drizzle-orm";

type updatingUser = Pick<User, "id" | "email" | "hashed_password">;

export async function createUser(user: NewUser): Promise<User | undefined> {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getUserById(userId: string): Promise<User | undefined> {
  const [result] = await db.select().from(users).where(eq(users.id, userId));
  return result;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const [result] = await db.select().from(users).where(eq(users.email, email));
  return result;
}

export async function updateUserCreds(
  user: updatingUser,
): Promise<User | undefined> {
  const { id, ...updates } = user;

  const [result] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, id))
    .returning();
  return result;
}

export async function updateChirpyRedStatus(
  userId: string,
): Promise<User | undefined> {
  const updates = { is_chirpy_red: true };

  const [result] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, userId))
    .returning();
  return result;
}

// Callers should check that a user was returned before reading is_chirpy_red.
