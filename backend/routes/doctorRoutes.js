import express from "express";
import {
  addDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} from "../controllers/doctorController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/",
  requireAuth(["admin", "receptionist", "doctor", "customer"]),
  getDoctors
);



router.get(
  "/:id",
  requireAuth(["admin", "receptionist", "doctor", "customer"]),
  getDoctorById
);


router.post(
  "/",
  requireAuth(["admin", "receptionist"]),
  addDoctor
);

router.put(
  "/:id",
  requireAuth(["admin", "receptionist"]),
  updateDoctor
);


router.delete(
  "/:id",
  requireAuth(["admin"]),
  deleteDoctor
);


export default router;
