import express from "express";
import {
  addPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} from "../controllers/patientController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// GET /patients → admin, receptionist, doctor
router.get(
  "/",
  requireAuth(["admin", "receptionist", "doctor"]),
  getPatients
);


router.get(
  "/:id",
  requireAuth(["admin", "receptionist", "doctor"]),
  getPatientById
);


router.post(
  "/",
  requireAuth(["admin", "receptionist"]),
  addPatient
);

router.put(
  "/:id",
  requireAuth(["admin", "receptionist"]),
  updatePatient
);


router.delete(
  "/:id",
  requireAuth(["admin"]),
  deletePatient
);

export default router;
