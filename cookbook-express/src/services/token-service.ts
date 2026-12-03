import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { tokens } from "../db/schema.js";
import sha256 from "../shared/hash.util.js";

export const getToken = async (token: string) => {
  return await db.query.tokens.findFirst({
    where: { tokenHash: await sha256(token) },
  });
};

export const addToken = async (
  token: string,
  type: "activation" | "reset" | "access" | "refresh",
  userId: number,
) => {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  return await db
    .insert(tokens)
    .values({
      userId,
      tokenHash: await sha256(token),
      type,
      expiresAt: nextWeek,
    })
    .returning();
};

export const deleteTokens = async (userId: number) => {
  return await db.delete(tokens).where(eq(tokens.userId, userId));
};
