import { eq, and } from "drizzle-orm";
import { db } from "../db/index.js";
import { recipes, recipeIngredients } from "../db/schema.js";
import { getIngredientByName, createIngredient } from "./ingredient-service.js";

export const getIngredientsForRecipe = async (recipeId: number) => {
  return await db.query.recipeIngredients.findMany({
    where: { recipeId },
    with: {
      ingredient: true,
    },
  });
};

export const getRecipesByIngredient = async (ingredientId: number) => {
  return await db
    .select({
      id: recipes.id,
      userId: recipes.userId,
      name: recipes.name,
      instructions: recipes.instructions,
      createdAt: recipes.createdAt,
    })
    .from(recipes)
    .innerJoin(recipeIngredients, eq(recipes.id, recipeIngredients.recipeId))
    .where(eq(recipeIngredients.ingredientId, ingredientId));
};

export async function addIngredientToRecipe(
  recipeId: number,
  ingredientName: string,
  quantity?: number,
  unit?: string,
  notes?: string,
) {
  let ingredient = await getIngredientByName(ingredientName);

  if (!ingredient) {
    ingredient = await createIngredient(ingredientName);
  }

  const [addedItem] = await db
    .insert(recipeIngredients)
    .values({
      recipeId,
      ingredientId: ingredient!.id,
      quantity,
      unit,
      notes,
    })
    .returning();

  return {
    ...addedItem,
    ingredient,
  };
}

export async function removeIngredientFromRecipe(
  recipeId: number,
  ingredientId: number,
) {
  const [removedItem] = await db
    .delete(recipeIngredients)
    .where(
      and(
        eq(recipeIngredients.recipeId, recipeId),
        eq(recipeIngredients.ingredientId, ingredientId),
      ),
    )
    .returning();

  return removedItem;
}

export async function updateRecipeIngredient(
  recipeId: number,
  ingredientId: number,
  quantity?: number,
  unit?: string,
  notes?: string,
) {
  const [updatedItem] = await db
    .update(recipeIngredients)
    .set({
      quantity,
      unit,
      notes,
    })
    .where(
      and(
        eq(recipeIngredients.recipeId, recipeId),
        eq(recipeIngredients.ingredientId, ingredientId),
      ),
    )
    .returning();

  return updatedItem;
}
