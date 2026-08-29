import express from "express";
import {
  addDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} from "../controllers/doctorController.js";

import { requireAuth } from "../middleware/auth.js";
import { validate, doctorCreateSchema, doctorUpdateSchema, idParamSchema } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/",
  requireAuth(["admin", "receptionist", "doctor", "customer"]),
  getDoctors
);



router.get(
  "/:id",
  requireAuth(["admin", "receptionist", "doctor", "customer"]),
  validate(idParamSchema),
  getDoctorById
);
router.post(
  "/",
  requireAuth(["admin", "receptionist"]),
  validate(doctorCreateSchema),
  addDoctor
);
router.put(
  "/:id",
  requireAuth(["admin", "receptionist"]),
  validate(doctorUpdateSchema),
  updateDoctor
);


router.delete(
  "/:id",
  requireAuth(["admin"]),
  deleteDoctor
);


export default router;
