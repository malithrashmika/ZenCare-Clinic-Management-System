import express from "express";
import {
  getDoctors,
  addDoctor,
  getDoctorById,
} from "../controllers/doctorController.js";

const router = express.Router();

router.get("/", getDoctors);
router.post("/", addDoctor);
router.get("/:id", getDoctorById);

export default router;
