import express from "express";
import { getInvoices, getInvoiceById, createInvoiceForAppointment, updateInvoiceStatus } from "../controllers/invoiceController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate, invoiceStatusSchema, idParamSchema } from "../middleware/validate.js";

const router = express.Router();

router.get("/", requireAuth(["admin", "receptionist"]), getInvoices);

router.get("/:id", requireAuth(["admin", "receptionist"]), validate(idParamSchema), getInvoiceById);
router.patch("/:id/status", requireAuth(["admin", "receptionist"]), validate(invoiceStatusSchema), updateInvoiceStatus);

router.post("/", requireAuth(["admin", "receptionist"]), createInvoiceForAppointment);

export default router;
