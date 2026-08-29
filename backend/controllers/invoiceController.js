import Invoice from "../models/invoice.js";
import Appointment from "../models/appointment.js";

// Get all invoices
export const getInvoices = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const [invoices, total] = await Promise.all([
      Invoice.find().populate("appointment", "date reason patient doctor status").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Invoice.countDocuments()
    ]);
    res.status(200).json({ data: invoices, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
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

/**
 * Create invoice for a given appointment
 * @param {Object} appointmentObj - Populated appointment object
 */
export const createInvoiceForAppointment= async (appointmentObj) => {
  try {
    // Ensure doctor and patient are populated
    const appointment = await Appointment.findById(appointmentObj._id)
      .populate("patient")
      .populate("doctor");

    if (!appointment) throw new Error("Appointment not found");
    if (!appointment.patient) throw new Error("Patient info missing");
    if (!appointment.doctor) throw new Error("Doctor info missing");

    // Check if invoice already exists
    const existingInvoice = await Invoice.findOne({ appointment: appointment._id });
    if (existingInvoice) {
      console.log("⚠ Invoice already exists for appointment", appointment._id);
      return existingInvoice;
    }

    // Safely fetch doctor's channel fee
    const doctorFee = appointment.doctor?.channelFee ?? 0;

    // Create invoice
    const invoice = await Invoice.create({
      appointment: appointment._id,
      patient: appointment.patient._id,
      doctor: appointment.doctor._id,
      doctorChannelFee: doctorFee,
      totalAmount: doctorFee,
      status: "Pending"
    });

    console.log("💰 Invoice created for appointment", appointment._id);
    return invoice;
  } catch (error) {
    console.error("❌ createInvoiceForAppointment error:", error);
    throw new Error("Invoice creation failed");
  }
};

export const updateInvoiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const invoice = await Invoice.findByIdAndUpdate(id, { status }, { new: true, runValidators: true });
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.status(200).json(invoice);
  } catch (error) {
    const msg = process.env.NODE_ENV === "production" ? "Internal server error" : error.message;
    res.status(500).json({ message: msg });
  }
};