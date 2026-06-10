import { db } from "../index.js";
import { Chirp, NewChirp, chirps } from "../schema.js";
import { asc, eq, and } from "drizzle-orm";

export async function insertChirp(chirp: NewChirp): Promise<Chirp | undefined> {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getAllChirps(): Promise<Chirp[]> {
  const result = await db.select().from(chirps).orderBy(asc(chirps.createdAt));
  return result;
}

export async function getChirpsByUserId(userId: string): Promise<Chirp[]> {
  const result = await db
    .select()
    .from(chirps)
    .where(eq(chirps.userId, userId))
    .orderBy(asc(chirps.createdAt));
  return result;
}

export async function getChirp(chirpId: string): Promise<Chirp | undefined> {
  const [result] = await db.select().from(chirps).where(eq(chirps.id, chirpId));
  return result;
}

export async function deleteChirp(
  chirpId: string,
  userId: string,
): Promise<Chirp | undefined> {
  const [result] = await db
    .delete(chirps)
    .where(and(eq(chirps.userId, userId), eq(chirps.id, chirpId)))
    .returning();
  return result;
}
