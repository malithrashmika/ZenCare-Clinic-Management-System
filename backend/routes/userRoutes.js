import express from "express";
import {
  getUsers,
  addUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth(["admin"]), getUsers);
router.post("/", requireAuth(["admin"]), addUser);
router.put("/:id", requireAuth(["admin"]), updateUser);
router.delete("/:id", requireAuth(["admin"]), deleteUser);

export default router;
