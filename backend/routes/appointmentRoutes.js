import express from "express";
import {
  getAppointments,
  getAppointmentById,
  addAppointment,
  updateAppointment,
  updateAppointmentStatus,
  checkOverlap,
} from "../controllers/appointmentController.js";

import { requireAuth } from "../middleware/auth.js";
import { validate, appointmentCreateSchema, appointmentStatusSchema } from "../middleware/validate.js";

const router = express.Router();

router.get("/", requireAuth(["admin", "receptionist", "doctor", "customer"]), getAppointments);

router.get("/check-overlap", requireAuth(["admin", "receptionist", "doctor", "customer"]), checkOverlap);

router.get("/:id", requireAuth(["admin", "receptionist", "doctor", "customer"]), getAppointmentById);


router.post("/save", requireAuth(["admin", "receptionist", "customer"]), validate(appointmentCreateSchema), addAppointment);

router.put("/:id", requireAuth(["admin", "receptionist"]), updateAppointment);

router.patch("/:id/status", requireAuth(["admin", "doctor"]), validate(appointmentStatusSchema), updateAppointmentStatus);

export default router;
