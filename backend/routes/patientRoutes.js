import express from "express";
import {
  addPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} from "../controllers/patientController.js";

import { requireAuth } from "../middleware/auth.js";
import { validate, patientCreateSchema, patientUpdateSchema, idParamSchema } from "../middleware/validate.js";

const router = express.Router();


router.get("/",requireAuth(["admin", "receptionist", "doctor", "customer"]),getPatients);

router.get("/:id",requireAuth(["admin", "receptionist", "doctor", "customer"]),validate(idParamSchema),getPatientById);
router.post("/save",requireAuth(["admin", "receptionist", "customer"]),validate(patientCreateSchema),addPatient);
router.put("/:id",requireAuth(["admin", "receptionist", "customer"]),validate(patientUpdateSchema),updatePatient);
router.delete("/:id",requireAuth(["admin"]),validate(idParamSchema),deletePatient);

export default router;
