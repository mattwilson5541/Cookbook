import { db } from "../db/index.js";
import { users } from "../db/schema.js";

export const getUserById = async (userId: number) => {
  return await db.query.users.findFirst({
    where: { id: userId },
  });
};

export const getUserByEmail = async (email: string) => {
  return await db.query.users.findFirst({
    where: { email },
  });
};

export const addUser = async (
  email: string,
  password: string,
  name: string,
) => {
  return await db
    .insert(users)
    .values({ email, password, name })
    .returning({
      id: users.id,
      email: users.email,
      name: users.name,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });
};
