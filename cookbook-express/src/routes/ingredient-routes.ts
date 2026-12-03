import { Router } from "express";
import {
  fetchAllIngredients,
  fetchIngredientById,
  addIngredient,
  modifyIngredient,
  removeIngredient,
} from "../controllers/ingredient-controller.js";
import { authenticateJWT } from "../shared/auth.util.js";
import { fetchRecipesByIngredient } from "../controllers/recipe-ingredient-controller.js";

const router = Router();

router.get("/ingredients", authenticateJWT, fetchAllIngredients);
router.get(
  "/ingredients/:ingredientId/recipes",
  authenticateJWT,
  fetchRecipesByIngredient,
);
router.get("/ingredients/:id", authenticateJWT, fetchIngredientById);
router.post("/ingredients", authenticateJWT, addIngredient);
router.patch("/ingredients/:id", authenticateJWT, modifyIngredient);
router.delete("/ingredients/:id", authenticateJWT, removeIngredient);

export default router;
