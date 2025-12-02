import express from "express";
import { getInvoices, getInvoiceById, createInvoiceForAppointment } from "../controllers/invoiceController.js";

const router = express.Router();

// Get all invoices
router.get("/", getInvoices);

// Get invoice by ID
router.get("/:id", getInvoiceById);

// Create invoice manually (optional)
router.post("/", createInvoiceForAppointment);

export default router;
