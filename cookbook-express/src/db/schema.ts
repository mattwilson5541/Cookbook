import {
  integer,
  pgTable,
  varchar,
  serial,
  text,
  timestamp,
  numeric,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { defineRelations, sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 75 }),
  email: varchar({ length: 75 }).notNull().unique(),
  password: varchar({ length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  instructions: text("instructions"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ingredients = pgTable(
  "ingredients",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
  },
  (table) => [
    // Prevents both "Garlic" and "garlic" at the database level
    uniqueIndex("ingredients_name_lower_idx").on(sql`lower(${table.name})`),
  ],
);

export const recipeIngredients = pgTable("recipe_ingredients", {
  id: serial("id").primaryKey(),
  recipeId: integer("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  ingredientId: integer("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "restrict" }),
  quantity: numeric("quantity", { precision: 10, scale: 2, mode: "number" }),
  unit: varchar("unit", { length: 50 }),
  notes: varchar("notes", { length: 255 }),
});

export const tokenTypeEnum = pgEnum("token_type", [
  "activation",
  "reset",
  "access",
  "refresh",
]);

export const tokens = pgTable(
  "tokens",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    type: tokenTypeEnum("type").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("tokens_user_id_idx").on(table.userId)],
);

export const relations = defineRelations(
  { users, tokens, recipes, ingredients, recipeIngredients },
  (r) => ({
    tokens: {
      user: r.one.users({
        from: r.tokens.userId,
        to: r.users.id,
      }),
    },
    users: {
      tokens: r.many.tokens(),
      recipes: r.many.recipes({
        from: r.users.id,
        to: r.recipes.userId,
      }),
    },
    recipes: {
      author: r.one.users({
        from: r.recipes.userId,
        to: r.users.id,
      }),
      recipeIngredients: r.many.recipeIngredients({
        from: r.recipes.id,
        to: r.recipeIngredients.recipeId,
      }),
    },
    ingredients: {
      recipeIngredients: r.many.recipeIngredients({
        from: r.ingredients.id,
        to: r.recipeIngredients.ingredientId,
      }),
    },
    recipeIngredients: {
      recipe: r.one.recipes({
        from: r.recipeIngredients.recipeId,
        to: r.recipes.id,
      }),
      ingredient: r.one.ingredients({
        from: r.recipeIngredients.ingredientId,
        to: r.ingredients.id,
      }),
    },
  }),
);
