import type { Request, Response } from "express";
import { z } from "zod";
import {
  getAllIngredients,
  getIngredientById,
  getIngredientByName,
  createIngredient,
  updateIngredient,
  deleteIngredient,
} from "../services/ingredient-service.js";
import { HttpStatusCodes } from "../shared/constants.js";

export const fetchAllIngredients = async (_req: Request, res: Response) => {
  const allIngredients = await getAllIngredients();
  return res.status(HttpStatusCodes.OK).json(allIngredients);
};

export const fetchIngredientById = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    id: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  const ingredient = await getIngredientById(parsedParams.data.id);

  if (!ingredient)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Ingredient not found" });

  return res.status(HttpStatusCodes.OK).json(ingredient);
};

export const addIngredient = async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(1),
  });

  const parsedRequestData = schema.safeParse(req.body);
  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { name } = parsedRequestData.data;

  const existingIngredient = await getIngredientByName(name);
  if (existingIngredient)
    return res
      .status(HttpStatusCodes.CONFLICT)
      .json({
        message: "Ingredient already exists",
        ingredient: existingIngredient,
      });

  const ingredient = await createIngredient(name);

  return res.status(HttpStatusCodes.CREATED).json(ingredient);
};

export const modifyIngredient = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    id: z.coerce.number(),
  });

  const bodySchema = z.object({
    name: z.string().min(1),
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
  const { name } = parsedRequestData.data;

  const duplicate = await getIngredientByName(name);
  if (duplicate && duplicate.id !== id)
    return res
      .status(HttpStatusCodes.CONFLICT)
      .json({ message: "Another ingredient with that name already exists" });

  const updatedIngredient = await updateIngredient(id, name);

  if (!updatedIngredient)
    return res
      .status(HttpStatusCodes.NOT_FOUND)
      .json({ message: "Ingredient not found" });

  return res.status(HttpStatusCodes.OK).json(updatedIngredient);
};

export const removeIngredient = async (req: Request, res: Response) => {
  const paramsSchema = z.object({
    id: z.coerce.number(),
  });

  const parsedParams = paramsSchema.safeParse(req.params);
  if (!parsedParams.success)
    return res.status(HttpStatusCodes.BAD_REQUEST).json(parsedParams.error);

  try {
    const deletedIngredient = await deleteIngredient(parsedParams.data.id);

    if (!deletedIngredient)
      return res
        .status(HttpStatusCodes.NOT_FOUND)
        .json({ message: "Ingredient not found" });

    return res.status(HttpStatusCodes.OK).json(deletedIngredient);
  } catch (error: any) {
    // PostgreSQL foreign_key_violation error code (triggered by onDelete: "restrict")
    if (error?.code === "23503") {
      return res.status(HttpStatusCodes.CONFLICT).json({
        message:
          "Cannot delete ingredient because it is still used in one or more recipes",
      });
    }
    throw error;
  }
};
