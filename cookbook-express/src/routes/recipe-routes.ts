import { Router } from "express";
import {
  addRecipe,
  getRecipes,
  modifyRecipe,
  removeRecipe,
} from "../controllers/recipe-controller.js";
import {
  fetchIngredientsForRecipe,
  linkIngredientToRecipe,
  modifyRecipeIngredient,
  unlinkIngredientFromRecipe,
} from "../controllers/recipe-ingredient-controller.js";
import { authenticateJWT } from "../shared/auth.util.js";

const router = Router();

router.get("/", authenticateJWT, getRecipes);
router.get(
  "/:recipeId/ingredients",
  authenticateJWT,
  fetchIngredientsForRecipe,
);
router.post("/", authenticateJWT, addRecipe);
router.post("/:recipeId/ingredients", authenticateJWT, linkIngredientToRecipe);
router.put("/:recipeId", authenticateJWT, modifyRecipe);
router.patch(
  "/:recipeId/ingredients/:ingredientId",
  authenticateJWT,
  modifyRecipeIngredient,
);
router.delete("/:recipeId", authenticateJWT, removeRecipe);
router.delete(
  "/:recipeId/ingredients/:ingredientId",
  authenticateJWT,
  unlinkIngredientFromRecipe,
);

export default router;
