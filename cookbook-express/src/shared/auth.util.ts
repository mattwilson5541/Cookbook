import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Request, Response } from "express";
import type { StringValue } from "ms";

import { getUserById } from "../services/user-service.js";
import { HttpStatusCodes, HttpStatusMessages } from "./constants.js";

const secretKey = process.env.JWT_SECRET!;

export function generateToken(
  userId: number,
  expiresIn: number | StringValue = "1d",
): string {
  const token = jwt.sign({ userId }, secretKey, {
    expiresIn: expiresIn,
  });

  return token;
}

export function encryptPassword(password: string): string {
  const encryptedPassword = jwt.sign({ password }, secretKey);

  return encryptedPassword;
}

export function verifyToken(token: string): string | JwtPayload | null {
  try {
    return jwt.verify(token, secretKey);
  } catch (err) {
    console.log(err);
    return null;
  }
}

export function authenticateJWT(req: Request, res: Response, next: Function) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(HttpStatusCodes.UNAUTHORIZED).json({
      message:
        HttpStatusMessages[
          HttpStatusCodes.UNAUTHORIZED as keyof typeof HttpStatusMessages
        ],
    });
  }

  const verified = verifyToken(token);
  if (!verified) {
    return res
      .status(HttpStatusCodes.UNAUTHORIZED)
      .json({ message: "Invalid Token" });
  }

  getUserById((verified as any).userId).then((user) => {
    if (user) {
      (req as any).user = user;
    } else {
      return res
        .status(HttpStatusCodes.UNAUTHORIZED)
        .json({ message: "User not found" });
    }

    next();
  });
}
