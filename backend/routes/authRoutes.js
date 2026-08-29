import express from "express";
import { 
  registerUser, 
  loginUser, 
  refreshToken, 
  logoutUser 
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) {
    return registerUser(req, res, next);
  }
  return requireAuth(["admin"])(req, res, () => registerUser(req, res, next));
});

router.post("/login", loginUser);

router.post("/refresh", refreshToken);

router.post("/logout", requireAuth(), logoutUser);

export default router;
