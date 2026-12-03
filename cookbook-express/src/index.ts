import express from "express";
import "dotenv/config";
import "./db/index.js";

import authRouter from "./routes/auth-routes.js";
import ingredientRouter from "./routes/ingredient-routes.js";
import recipeRouter from "./routes/recipe-routes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRouter);
app.use("/api/ingredients", ingredientRouter);
app.use("/api/recipes", recipeRouter);

app.listen(port, () => {
  console.log(`Server running on port http://localhost:${port}`);
});
