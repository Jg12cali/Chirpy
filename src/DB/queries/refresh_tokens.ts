import { db } from "../index.js";
import { refresh_tokens } from "../schema.js";
import type { Newtokenrow, RefreshToken } from "../schema.js";
import { eq } from "drizzle-orm";

export async function insertToken(
  token: Newtokenrow,
): Promise<RefreshToken | undefined> {
  const [result] = await db
    .insert(refresh_tokens)
    .values(token)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getToken(
  token: string,
): Promise<RefreshToken | undefined> {
  const [result] = await db
    .select()
    .from(refresh_tokens)
    .where(eq(refresh_tokens.token, token));
  return result;
}

export async function revokeToken(
  token: string,
): Promise<RefreshToken | undefined> {
  const now = new Date();

  const [result] = await db
    .update(refresh_tokens)
    .set({ revoked_at: now, updatedAt: now })
    .where(eq(refresh_tokens.token, token))
    .returning();

  return result;
}
