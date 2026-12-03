import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { ingredients } from "../db/schema.js";

export const getAllIngredients = async () => {
  return await db.query.ingredients.findMany({
    orderBy: { name: "asc" },
  });
};

export const getIngredientById = async (ingredientId: number) => {
  return await db.query.ingredients.findFirst({
    where: { id: ingredientId },
  });
};

export const getIngredientByName = async (name: string) => {
  const normalizedName = name.trim().toLowerCase();

  return await db.query.ingredients.findFirst({
    where: { name: normalizedName },
  });
};

export async function createIngredient(name: string) {
  const normalizedName = name.trim().toLowerCase();

  const [createdIngredient] = await db
    .insert(ingredients)
    .values({
      name: normalizedName,
    })
    .returning();

  return createdIngredient;
}

export async function updateIngredient(ingredientId: number, name: string) {
  const normalizedName = name.trim().toLowerCase();

  const [updatedIngredient] = await db
    .update(ingredients)
    .set({
      name: normalizedName,
    })
    .where(eq(ingredients.id, ingredientId))
    .returning();

  return updatedIngredient;
}

export async function deleteIngredient(ingredientId: number) {
  const [deletedIngredient] = await db
    .delete(ingredients)
    .where(eq(ingredients.id, ingredientId))
    .returning();

  return deletedIngredient;
}
