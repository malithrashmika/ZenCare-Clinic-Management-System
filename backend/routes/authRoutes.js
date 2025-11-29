import express from "express";
import { 
  registerUser, 
  loginUser, 
  refreshToken, 
  logoutUser 
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Only ADMIN can register new users
router.post("/register", requireAuth(["admin"]), registerUser);

// Public login route
router.post("/login", loginUser);

// Refresh token
router.post("/refresh", refreshToken);

// Logout
router.post("/logout", requireAuth(), logoutUser);

export default router;
