import express from "express";
import { 
  registerUser, 
  loginUser, 
  refreshToken, 
  logoutUser 
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", requireAuth(["admin"]), registerUser);

router.post("/login", loginUser);

router.post("/refresh", refreshToken);

router.post("/logout", requireAuth(), logoutUser);

export default router;
