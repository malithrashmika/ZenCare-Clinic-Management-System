import Invoice from "../models/invoice.js";
import Appointment from "../models/appointment.js";

// Get all invoices
export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("appointment", "date reason patient doctor status")
      .sort({ createdAt: -1 });

    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get invoice by ID
export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate("appointment", "date reason patient doctor status");

    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create invoice manually (optional, mostly automatic)
export const createInvoice = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId)
      .populate("patient doctor");

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const existing = await Invoice.findOne({ appointment: appointment._id });
    if (existing) return res.status(400).json({ message: "Invoice already exists" });

    const invoice = await Invoice.create({ appointment: appointment._id });
    res.status(201).json({ message: "Invoice created", invoice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
