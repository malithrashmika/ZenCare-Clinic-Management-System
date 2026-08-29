// controllers/appointmentController.js
import mongoose from "mongoose";
import Appointment from "../models/appointment.js";
import Patient from "../models/patient.js";
import Doctor from "../models/doctor.js";
import Invoice from "../models/invoice.js";
import {
  validateDoctorAvailability
} from "../utils/appointmentValidator.js";

import {
  sendAppointmentCreated,
  sendAppointmentCancelled,
  sendAppointmentRescheduled,
  sendAppointmentCompleted,
} from "../services/emailService.js";

import {
  scheduleAppointmentReminder,
  scheduleAppointmentExpiredEmail,
} from "../agenda.js";

import { createInvoiceForAppointment } from "../services/invoiceService.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// -------------------- Utilities --------------------
const ensurePopulated = async (appointment) => {
  // Re-fetch with populate to ensure nested fields present
  return await Appointment.findById(appointment._id)
    .populate("patient", "name email phone")
    .populate("doctor", "name email specialization phone channelFee");
};

// -------------------- Controller Methods --------------------

// GET /api/appointments?status=&doctor=&page=&limit=
export const getAppointments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.doctor && isValidObjectId(req.query.doctor)) filter.doctor = req.query.doctor;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate("patient", "name email phone")
        .populate("doctor", "name specialization channelFee phone")
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit).lean(),
      Appointment.countDocuments(filter)
    ]);
    return res.status(200).json({ data: appointments, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error("❌ getAppointments error:", err);
    return res.status(500).json({ message: "Failed to fetch appointments" });
  }
};

// GET /api/appointments/:id
export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid appointment id" });

    const appointment = await Appointment.findById(id)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization phone channelFee");

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    return res.status(200).json(appointment);
  } catch (err) {
    console.error("❌ getAppointmentById error:", err);
    return res.status(500).json({ message: "Failed to fetch appointment" });
  }
};

// POST /api/appointments
export const addAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, dateTime, reason } = req.body;
    
    // Front-end might send 'dateTime' instead of 'date'
    const appointmentDate = date || dateTime;

    // Basic validation
    if (!patientId || !doctorId || !appointmentDate) {
      return res.status(400).json({ message: "patientId, doctorId, and date/dateTime are required" });
    }
    if (!isValidObjectId(patientId) || !isValidObjectId(doctorId)) {
      return res.status(400).json({ message: "Invalid patientId or doctorId" });
    }

    // Ensure referenced docs exist
    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    
    const check = await validateDoctorAvailability(doctor._id, appointmentDate);
    if (!check.valid) return res.status(400).json({ message: check.message });

    // Create appointment using ObjectId types (prevents storing plain strings)
    const appointment = new Appointment({
      patient: patient,
      doctor: doctor,
      date: new Date(appointmentDate),
      reason: reason || "",
      status: "Scheduled",
    });

    await appointment.save();

    // Populate small fields for immediate use
    const populated = await ensurePopulated(appointment);

    console.log("📅 Appointment created:", populated);

    // Send immediate confirmation email (do not block if email fails)
    try {
      await sendAppointmentCreated(populated);
      console.log("📧 Appointment created email sent");
    } catch (emailErr) {
      console.error("❌ sendAppointmentCreated error:", emailErr);
    }

    // Schedule reminder (Agenda)
    try {
      await scheduleAppointmentReminder(populated);
      console.log("⏰ Reminder scheduled for appointment:", populated._id);
    } catch (schedErr) {
      console.error("❌ scheduleAppointmentReminder error:", schedErr);
    }

    return res.status(201).json({
      message: "Appointment created successfully and reminder scheduled",
      appointment: populated,
    });
  } catch (err) {
    console.error("❌ addAppointment error:", err);
    return res.status(500).json({ message: "Failed to create appointment" });
  }
};

// PUT /api/appointments/:id  -- update appointment (reschedule etc)
export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid appointment id" });
    const existing = await Appointment.findById(id);
    if (!existing) return res.status(404).json({ message: "Appointment not found" });
    const allowed = {};
    if (req.body.date) allowed.date = new Date(req.body.date);
    if (req.body.reason !== undefined) allowed.reason = req.body.reason;
    if (req.body.doctor && isValidObjectId(req.body.doctor)) allowed.doctor = req.body.doctor;
    if (allowed.date || allowed.doctor) {
      const check = await validateDoctorAvailability(
        allowed.doctor || existing.doctor,
        allowed.date || existing.date
      );
      if (!check.valid) return res.status(400).json({ message: check.message });
    }
    if (req.body.patient && isValidObjectId(req.body.patient)) allowed.patient = req.body.patient;
    allowed.status = "Rescheduled";
    const appointment = await Appointment.findByIdAndUpdate(id, { $set: allowed }, { new: true });
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const populated = await ensurePopulated(appointment);

    // Send rescheduled email (best-effort)
    try {
      await sendAppointmentRescheduled(populated);
      console.log("📧 Appointment rescheduled email sent");
    } catch (err) {
      console.error("❌ sendAppointmentRescheduled error:", err);
    }

    // If date changed, re-schedule reminder (best-effort)
    if (allowed.date) {
      try {
        await scheduleAppointmentReminder(populated);
      } catch (err) {
        console.error("❌ scheduleAppointmentReminder (reschedule) error:", err);
      }
    }

    return res.status(200).json({ message: "Appointment updated", appointment: populated });
  } catch (err) {
    console.error("❌ updateAppointment error:", err);
    return res.status(500).json({ message: "Failed to update appointment" });
  }
};

// PATCH /api/appointments/:id/status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid appointment id" });
    if (!status || !["Pending", "Scheduled", "Completed", "Rescheduled", "Cancelled", "Expired"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    let appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    // If status already same, return current populated doc
    if (appointment.status === status) {
      const populated = await ensurePopulated(appointment);
      return res.status(200).json({ message: `Appointment is already ${status}`, appointment: populated });
    }

    // Update status and save
    appointment.status = status;
    await appointment.save();

    // Re-populate for email/invoice
    appointment = await ensurePopulated(appointment);

    // Ensure patient exists before actions that need it
    const hasPatient = appointment.patient && appointment.patient.email;

    // --------- Completed ----------
    if (status === "Completed") {
      // Prevent duplicate invoices
      try {
        const existing = await Invoice.findOne({ appointment: appointment._id });
        if (!existing) {
          // createInvoiceForAppointment expects a populated appointment
          await createInvoiceForAppointment(appointment);
          console.log("💰 Invoice created for appointment", appointment._id);
        } else {
          console.log("⚠ Invoice already exists for appointment", appointment._id);
        }
      } catch (invErr) {
        console.error("❌ createInvoiceForAppointment error:", invErr);
        // don't throw — continue to send email/schedule expiry
      }

      // Send completed email if patient email present
      if (hasPatient) {
        try {
          await sendAppointmentCompleted(appointment);
          console.log("📧 Appointment completed email sent to", appointment.patient.email);
        } catch (emailErr) {
          console.error("❌ sendAppointmentCompleted error:", emailErr);
        }
      } else {
        console.warn("⚠ No patient/email available to send completed email for appointment", appointment._id);
      }

      // Schedule expired email (optional)
      try {
        await scheduleAppointmentExpiredEmail(appointment);
      } catch (schedErr) {
        console.error("❌ scheduleAppointmentExpiredEmail error:", schedErr);
      }
    }

    // --------- Cancelled ----------
    if (status === "Cancelled") {
      if (hasPatient) {
        try {
          await sendAppointmentCancelled(appointment);
          console.log("📧 Appointment cancelled email sent to", appointment.patient.email);
        } catch (emailErr) {
          console.error("❌ sendAppointmentCancelled error:", emailErr);
        }
      } else {
        console.warn("⚠ No patient/email available to send cancelled email for appointment", appointment._id);
      }

      // Optionally schedule expired email to mark missed in future logic (if you want)
      try {
        await scheduleAppointmentExpiredEmail(appointment);
      } catch (schedErr) {
        console.error("❌ scheduleAppointmentExpiredEmail error:", schedErr);
      }
    }

    // For other statuses you can add logic similarly

    return res.status(200).json({ message: `Appointment marked as ${status}`, appointment });
  } catch (err) {
    console.error("❌ updateAppointmentStatus error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const checkOverlap = async (req, res) => {
  try {
    const { doctorId, dateTime, excludeId } = req.query;
    if (!doctorId || !dateTime) {
      return res.status(400).json({ message: "doctorId and dateTime are required" });
    }

    const slotMs = 30 * 60 * 1000;
    const dt = new Date(dateTime);
    const query = {
      doctor: doctorId,
      date: { $gte: new Date(dt.getTime() - slotMs + 1000), $lt: new Date(dt.getTime() + slotMs) },
      status: { $ne: "Cancelled" }
    };
    if (excludeId && isValidObjectId(excludeId)) query._id = { $ne: excludeId };
    const overlap = await Appointment.findOne(query);
    return res.status(200).json({ hasOverlap: !!overlap });
  } catch (error) {
    console.error("❌ checkOverlap error:", error);
    return res.status(500).json({ message: error.message });
  }
};

