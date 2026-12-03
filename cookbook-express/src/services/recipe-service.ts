//import { eq, SQL, and } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { recipes } from "../db/schema.js";

export const getAllRecipes = async () => {
  return await db.query.recipes.findMany();
};

export const getRecipesForUser = async (userId: number) => {
  return await db.query.recipes.findMany({
    where: { userId },
  });
};

export async function createRecipe(
  name: string,
  instructions: string,
  userId: number,
) {
  const [createdRecipe] = await db
    .insert(recipes)
    .values({
      name: name,
      instructions: instructions,
      userId: userId,
    })
    .returning();

  return createdRecipe;
}

export async function updateRecipe(
  recipeId: number,
  name: string,
  instructions: string,
) {
  const [updatedRecipe] = await db
    .update(recipes)
    .set({
      name: name,
      instructions: instructions,
    })
    .where(eq(recipes.id, recipeId))
    .returning();

  return updatedRecipe;
}

export async function deleteRecipe(recipeId: number) {
  const [deletedRecipe] = await db
    .delete(recipes)
    .where(eq(recipes.id, recipeId))
    .returning();

  return deletedRecipe;
}
