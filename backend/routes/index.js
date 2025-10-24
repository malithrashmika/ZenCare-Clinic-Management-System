import express from "express";
import userRoutes from "./userRoutes.js";
import patientRoutes from "./patientRoutes.js";
import doctorRoutes from "./doctorRoutes.js";
import appointmentRoutes from "./appointmentRoutes.js";

const router = express.Router();

router.use("/api/users", userRoutes);
router.use("/api/patients", patientRoutes);
router.use("/api/doctors", doctorRoutes);
router.use("/api/appointments", appointmentRoutes);

export default router;
