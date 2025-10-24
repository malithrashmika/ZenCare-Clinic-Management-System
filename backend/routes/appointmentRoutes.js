import express from "express";
import {
  getAppointments,
  addAppointment,
  updateAppointment,
  getAppointmentById,
  markAppointmentCompleted,
  markAppointmentCancelled,
} from "../controllers/appointmentController.js";

const router = express.Router();

router.get("/", getAppointments);
router.post("/", addAppointment);
router.put("/:id", updateAppointment);
router.get("/:id", getAppointmentById);
router.patch("/:id/complete", markAppointmentCompleted);
router.patch("/:id/cancel", markAppointmentCancelled);

export default router;
