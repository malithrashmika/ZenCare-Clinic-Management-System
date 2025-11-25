import express from "express";
import {
  getAppointments,
  getAppointmentById,
  addAppointment,
  updateAppointment,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";

const router = express.Router();

// 📝 Get all appointments with optional filters (status, doctor)
router.get("/", getAppointments);

// 📝 Get single appointment by ID
router.get("/:id", getAppointmentById);

// 📝 Create new appointment
router.post("/", addAppointment);

// 📝 Update an appointment (reschedule, update reason, etc.)
router.put("/:id", updateAppointment);

// 📝 Update appointment status (Completed, Cancelled, Pending)
router.patch("/:id/status", updateAppointmentStatus);

export default router;
