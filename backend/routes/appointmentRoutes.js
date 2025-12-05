import express from "express";
import {
  getAppointments,
  getAppointmentById,
  addAppointment,
  updateAppointment,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth(["admin", "receptionist", "doctor"]), getAppointments);

router.get("/:id", requireAuth(["admin", "receptionist", "doctor"]), getAppointmentById);

router.post("/", requireAuth(["admin", "receptionist"]), addAppointment);

router.put("/:id", requireAuth(["admin", "receptionist"]), updateAppointment);

router.patch("/:id/status", requireAuth(["admin", "doctor"]), updateAppointmentStatus);

export default router;
