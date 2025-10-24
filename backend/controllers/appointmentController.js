import Appointment from "../models/appointment.js";
import { sendEmail } from "../services/emailService.js";
import Patient from "../models/patient.js";
import Doctor from "../models/doctor.js";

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

// Add new appointment
export const addAppointment = async (req, res) => {
  try {
    const { patient, doctor, date } = req.body;

    if (patient) {
      const existingPatient = await Patient.findById(patient);
      if (!existingPatient) return res.status(404).json({ message: "Patient not found" });
    }

    if (doctor) {
      const existingDoctor = await Doctor.findById(doctor);
      if (!existingDoctor) return res.status(404).json({ message: "Doctor not found" });

      // Check for overlapping if date also provided
      if (date) {
        const overlapping = await Appointment.findOne({ doctor, date, _id: { $ne: req.params.id } });
        if (overlapping) return res.status(400).json({ message: "Doctor is already booked at this time" });
      }
    } 

    // 4. Create appointment
    const appointment = new Appointment({ patient, doctor, date, reason });
    await appointment.save();

    await sendEmail(
        appointment.patientEmail,
        "Appointment Confirmation",
         `<h3>Hi ${appointment.patientName},</h3>
          <p>Your appointment with Dr. ${appointment.doctorName} is confirmed for 
          <b>${appointment.date}</b> at <b>${appointment.time}</b>.</p>
          <p>Thank you for choosing our clinic!</p>`
    );

    res.status(201).json({ message: "Appointment created successfully", appointment });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update appointment
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!appointment) return res.status(404).json({ message: "Not found" });

    // ✅ Send status update email
    await sendEmail(
      appointment.patientEmail,
      `Appointment ${status}`,
      `<h3>Hi ${appointment.patientName},</h3>
       <p>Your appointment with Dr. ${appointment.doctorName} on ${appointment.date} 
       has been marked as <b>${status}</b>.</p>`
    );

    res.json(appointment);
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

    res.status(200).json({ message: "Appointment cancelled successfully", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const autoExpireAppointments = async () => {
  try {
    const now = new Date();
    const updated = await Appointment.updateMany(
      { date: { $lt: now }, status: "Scheduled" },
      { $set: { status: "Expired" } }
    );

    if (updated.modifiedCount > 0) {
      console.log(`⏰ Auto-expired ${updated.modifiedCount} missed appointments`);
    }
  } catch (error) {
    console.error("Error auto-expiring appointments:", error.message);
  }
};
