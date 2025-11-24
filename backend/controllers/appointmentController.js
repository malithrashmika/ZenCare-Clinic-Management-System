import Appointment from "../models/appointment.js";
import { sendAppointmentCreated, sendAppointmentCancelled ,sendAppointmentRescheduled } from "../services/emailService.js";
import Patient from "../models/patient.js";
import Doctor from "../models/doctor.js";
import { scheduleAppointmentReminder,scheduleAppointmentExpiredEmail } from "../agenda.js";
import { createInvoiceForAppointment } from "../services/invoiceService.js";

console.log("ScheduleReminder:", scheduleAppointmentReminder);


// Get all appointments
export const getAppointments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.doctor) filter.doctor = req.query.doctor;
    const appointments = await Appointment.find(filter)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization")
      .sort({ createdAt: -1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization");

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    res.status(200).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, reason } = req.body;

    if (!patientId || !doctorId || !date) {
      return res.status(400).json({ message: "patientId, doctorId, and date are required" });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      date,
      reason,
    });

    await appointment.populate([
      { path: "patient", select: "name email" },
      { path: "doctor", select: "name email" },
    ]);

    console.log("📅 Appointment before email:", appointment);

    await sendAppointmentCreated(appointment);
    await scheduleAppointmentReminder(appointment);

    return res.status(201).json({
      message: "Appointment created successfully and reminder scheduled",
      appointment,
    });
  } catch (error) {
    console.error("❌ Appointment creation error:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Update Appointment
export const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    await appointment.populate([
      { path: "patient", select: "name email" },
      { path: "doctor", select: "name email" },
    ]);

    sendAppointmentRescheduled(appointment);
    res.status(200).json({ message: "Appointment updated", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const markAppointmentCompleted = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    appointment.status = "Completed";
    await appointment.save();
    // If doctor marks as completed → send thank-you email

    await appointment.populate([
      { path: "patient", select: "name email" },
      { path: "doctor", select: "name email" },
    ]);

    await sendAppointmentCompleted(appointment);
    await scheduleAppointmentExpiredEmail(appointment);

    res.status(200).json({ message: "Appointment marked as completed", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const markAppointmentCancelled = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    appointment.status = "Cancelled";
    await appointment.save();
    await sendAppointmentCancelled(appointment);

    await appointment.populate([
      { path: "patient", select: "name email" },
      { path: "doctor", select: "name email" },
    ]);

    await sendAppointmentCancelled(appointment);

    res.status(200).json({ message: "Appointment cancelled successfully", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Auto-expire old appointments