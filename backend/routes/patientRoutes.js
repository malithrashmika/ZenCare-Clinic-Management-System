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


router.get("/",requireAuth(["admin", "receptionist", "doctor", "customer"]),getPatients);

router.get("/:id",requireAuth(["admin", "receptionist", "doctor", "customer"]),getPatientById);

router.post("/save",requireAuth(["admin", "receptionist", "customer"]),addPatient);

router.put("/:id",requireAuth(["admin", "receptionist", "customer"]),updatePatient);

router.delete("/:id",requireAuth(["admin"]),deletePatient);

export default router;
