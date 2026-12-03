import type { Request, Response } from "express";
import {
  createRecipe,
  deleteRecipe,
  getAllRecipes,
  updateRecipe,
} from "../services/recipe-service.js";
import z from "zod";
import { HttpStatusCodes } from "../shared/constants.js";

export const getRecipes = async (req: Request, res: Response) => {
  const recipesForUser = getAllRecipes();
  res.json(recipesForUser);
};

export const addRecipe = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    userId: z.coerce.number(),
  });

  const bodySchema = z.object({
    name: z.string(),
    instructions: z.string(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const parsedRequestData = bodySchema.safeParse(req.body);
  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { userId } = parsedParams.data;
  const { name, instructions } = parsedRequestData.data;

  const recipe = await createRecipe(name, instructions, userId);

  return res.status(HttpStatusCodes.CREATED).json(recipe);
};

export const modifyRecipe = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    id: z.coerce.number(),
  });

  const bodySchema = z.object({
    recipeId: z.coerce.number(),
    name: z.string(),
    instructions: z.string(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const parsedRequestData = bodySchema.safeParse(req.body);
  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { id } = parsedParams.data;
  const { name, instructions } = parsedRequestData.data;

  const updatedRecipe = await updateRecipe(id, name, instructions);

  if (!updatedRecipe)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Recipe not found" });

  return res.status(HttpStatusCodes.OK).json(updatedRecipe);
};

export const removeRecipe = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    id: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const { id } = parsedParams.data;

  const deletedRecipe = await deleteRecipe(id);

  if (!deletedRecipe)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Recipe not found" });

  return res.status(HttpStatusCodes.OK).json(deletedRecipe);
};
