import express from "express";
import {
  getDoctors,
  addDoctor,
  getDoctorById,
  updateDoctor,
  deleteDoctor
} from "../controllers/doctorController.js";

const router = express.Router();

router.get("/", getDoctors);
router.post("/", addDoctor);
router.get("/:id", getDoctorById);
router.put("/:id", updateDoctor);   
router.delete("/:id", deleteDoctor);

export default router;
