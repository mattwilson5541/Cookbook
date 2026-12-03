import type { Request, Response } from "express";
import { z } from "zod";
import { addUser, getUserByEmail } from "../services/user-service.js";
import { HttpStatusCodes, TokenTypes } from "../shared/constants.js";
import {
  encryptPassword,
  generateToken,
  verifyToken,
} from "../shared/auth.util.js";
import { addToken, deleteTokens, getToken } from "../services/token-service.js";
import type { JwtPayload } from "jsonwebtoken";

export const register = async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(3).max(75),
    email: z.email(),
    //at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special character
    password: z
      .string()
      .min(8)
      .max(50)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
          message:
            "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special character",
        },
      ),
  });

  const parsedRequestData = schema.safeParse(req.body);

  if (!parsedRequestData.success) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);
  }

  let { email, password, name } = parsedRequestData.data;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "User already exists." });
  }

  password = encryptPassword(password);

  const user = await addUser(email, password, name);

  return res.status(HttpStatusCodes.CREATED).json(user);
};

export const login = async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.email(),
    password: z.string().min(6).max(50),
  });

  const parsedRequestData = schema.safeParse(req.body);

  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { email, password } = parsedRequestData.data;

  const user = await getUserByEmail(email);

  if (!user)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "User not found" });

  const decrypted = verifyToken(user.password!) as JwtPayload;
  if (password != decrypted.password)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "Invalid Password" });

  await deleteTokens(user.id);

  const accessToken = generateToken(user.id);
  const refreshToken = generateToken(user.id, "7d");

  addToken(accessToken, TokenTypes.ACCESS, user.id);
  addToken(refreshToken, TokenTypes.REFRESH, user.id);

  const session = {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, name: user.name },
  };

  return res.status(HttpStatusCodes.OK).json(session);
};

export const refreshToken = async (req: Request, res: Response) => {
  const schema = z.object({
    refreshToken: z.string(),
  });

  const parsedRequestData = schema.safeParse(req.body);

  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { refreshToken } = parsedRequestData.data;

  const isTokenValid = verifyToken(refreshToken);

  if (!isTokenValid)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "Token is invalid or expired" });

  const existingRefreshToken = await getToken(refreshToken);

  if (!existingRefreshToken || existingRefreshToken.type !== TokenTypes.REFRESH)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "Invalid Token" });

  const userId = existingRefreshToken.userId;

  const accessToken = generateToken(userId);
  const newRefreshToken = generateToken(userId, "7d");

  await deleteTokens(userId);

  addToken(accessToken, TokenTypes.ACCESS, userId);
  addToken(newRefreshToken, TokenTypes.REFRESH, userId);

  return res.status(HttpStatusCodes.OK).json({ accessToken, refreshToken });
};

export const logout = async (req: Request, res: Response) => {
  const schema = z.object({
    refreshToken: z.string(),
  });

  const parsedRequestData = schema.safeParse(req.body);

  if (!parsedRequestData.success)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json(parsedRequestData.error);

  const { refreshToken } = parsedRequestData.data;

  const isTokenValid = verifyToken(refreshToken);

  if (!isTokenValid)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "Token is invalid or expired" });

  const existingRefreshToken = await getToken(refreshToken);

  if (!existingRefreshToken || existingRefreshToken.type !== TokenTypes.REFRESH)
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ message: "Invalid Token" });

  const userId = existingRefreshToken.userId;

  await deleteTokens(userId);

  return res.status(HttpStatusCodes.OK).json("Logged Out");
};
