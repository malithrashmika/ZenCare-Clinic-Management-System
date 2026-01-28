import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/stats", requireAuth(["admin", "receptionist", "doctor", "customer"]), getDashboardStats);

export default router;
