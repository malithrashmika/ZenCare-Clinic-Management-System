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

// 📝 Get all appointments with optional filters (status, doctor)
router.get("/", requireAuth(["admin", "receptionist", "doctor"]), getAppointments);

// 📝 Get single appointment by ID
router.get("/:id", requireAuth(["admin", "receptionist", "doctor"]), getAppointmentById);

// 📝 Create new appointment
router.post("/", requireAuth(["admin", "receptionist"]), addAppointment);

// 📝 Update an appointment (reschedule, update reason, etc.)
router.put("/:id", requireAuth(["admin", "receptionist"]), updateAppointment);

// 📝 Update appointment status (Completed, Cancelled, Pending)
router.patch("/:id/status", requireAuth(["admin", "doctor"]), updateAppointmentStatus);

export default router;
