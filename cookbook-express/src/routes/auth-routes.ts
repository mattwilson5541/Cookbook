import { Router } from "express";
import {
  login,
  logout,
  refreshToken,
  register,
} from "../controllers/auth-controller.js";

const router = Router();

router.post("/login", login);
router.post("/logout", logout);
router.post("/refresh_token", refreshToken);
router.post("/register", register);

export default router;
