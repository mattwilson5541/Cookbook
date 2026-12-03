import { drizzle } from "drizzle-orm/node-postgres";
import { relations } from "./schema.js";

export const db = drizzle(process.env.DB_URL!, { relations });
