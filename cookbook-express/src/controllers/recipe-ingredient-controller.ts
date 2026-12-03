import type { Request, Response } from "express";
import { z } from "zod";
import {
  getIngredientsForRecipe,
  getRecipesByIngredient,
  addIngredientToRecipe,
  removeIngredientFromRecipe,
  updateRecipeIngredient,
} from "../services/recipe-ingredient-service.js";
import { HttpStatusCodes } from "../shared/constants.js";

export const fetchIngredientsForRecipe = async (
  req: Request,
  res: Response,
) => {
  const paramsSchema = z.object({
    recipeId: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const items = await getIngredientsForRecipe(parsedParams.data.recipeId);
  return res.status(HttpStatusCodes.OK).json(items);
};

export const fetchRecipesByIngredient = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    ingredientId: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const matchingRecipes = await getRecipesByIngredient(
    parsedParams.data.ingredientId,
  );
  return res.status(HttpStatusCodes.OK).json(matchingRecipes);
};

export const linkIngredientToRecipe = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    recipeId: z.coerce.number(),
  });

  const bodySchema = z.object({
    name: z.string().min(1),
    quantity: z.number().optional(),
    unit: z.string().optional(),
    notes: z.string().optional(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const parsedBody = bodySchema.safeParse(req.body);
  if (!parsedBody.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedBody.error);

  const { recipeId } = parsedParams.data;
  const { name, quantity, unit, notes } = parsedBody.data;

  try {
    const addedItem = await addIngredientToRecipe(
      recipeId,
      name,
      quantity,
      unit,
      notes,
    );

    return res.status(HttpStatusCodes.CREATED).json(addedItem);
  } catch (error: any) {
    // 23503: recipeId doesn't exist | 23505: ingredient already linked (if using composite PK)
    if (error?.code === "23503") {
      return res
        .status(HttpStatusCodes.NOT_FOUND)
        .json({ message: "Recipe not found" });
    }
    if (error?.code === "23505") {
      return res
        .status(HttpStatusCodes.CONFLICT)
        .json({ message: "This ingredient is already added to the recipe" });
    }
    throw error;
  }
};

export const unlinkIngredientFromRecipe = async (
  req: Request,
  res: Response,
) => {
  const paramsSchema = z.object({
    recipeId: z.coerce.number(),
    ingredientId: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const { recipeId, ingredientId } = parsedParams.data;

  const removedItem = await removeIngredientFromRecipe(recipeId, ingredientId);

  if (!removedItem)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Ingredient not found on this recipe" });

  return res.status(HttpStatusCodes.OK).json(removedItem);
};

export const modifyRecipeIngredient = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    recipeId: z.coerce.number(),
    ingredientId: z.coerce.number(),
  });

  const bodySchema = z.object({
    quantity: z.number().optional(),
    unit: z.string().optional(),
    notes: z.string().optional(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const parsedBody = bodySchema.safeParse(req.body);
  if (!parsedBody.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedBody.error);

  const { recipeId, ingredientId } = parsedParams.data;
  const { quantity, unit, notes } = parsedBody.data;

  const updatedItem = await updateRecipeIngredient(
    recipeId,
    ingredientId,
    quantity,
    unit,
    notes,
  );

  if (!updatedItem)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Ingredient not found on this recipe" });

  return res.status(HttpStatusCodes.OK).json(updatedItem);
};
