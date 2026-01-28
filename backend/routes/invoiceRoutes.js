import express from "express";
import { getInvoices, getInvoiceById, createInvoiceForAppointment, updateInvoiceStatus } from "../controllers/invoiceController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all invoices - Admin and Receptionist
router.get("/", requireAuth(["admin", "receptionist"]), getInvoices);

// Get invoice by ID - Admin, Receptionist, and possibly Doctor/Customer (simplified to staff for now)
router.get("/:id", requireAuth(["admin", "receptionist"]), getInvoiceById);

// Update status - Admin and Receptionist
router.patch("/:id/status", requireAuth(["admin", "receptionist"]), updateInvoiceStatus);

// Create invoice manually - Admin and Receptionist
router.post("/", requireAuth(["admin", "receptionist"]), createInvoiceForAppointment);


export default router;
