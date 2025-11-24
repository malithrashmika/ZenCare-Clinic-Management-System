import Doctor from "../models/doctor.js";
import { sendDoctorCreated } from "../services/emailService.js";

// Get all doctors
export const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    res.status(200).json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new doctor
export const addDoctor = async (req, res) => {
  try {
    const existingDoctor = await Doctor.findOne({ email: req.body.email });

    if (existingDoctor) {
      return res.status(400).json({ message: "Doctor already exists" });
    }
    const doctor = new Doctor(req.body);
    await doctor.save();
    await sendDoctorCreated(doctor);
    res.status(201).json({ message: "Doctor added successfully", doctor });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Duplicate entry detected" });
    }
    res.status(400).json({ message: error.message });
  }
};

// Get doctor by ID
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.status(200).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    res.status(200).json({ message: "Doctor updated successfully", doctor });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    res.status(200).json({ message: "Doctor deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Automatically update past appointments to "Completed"
export const autoUpdateAppointmentStatus = async () => {
  try {
    const now = new Date();
    const updated = await Appointment.updateMany(
      { date: { $lt: now }, status: "Scheduled" },
      { $set: { status: "Completed" } }
    );

    if (updated.modifiedCount > 0) {
      console.log(`✅ Auto-updated ${updated.modifiedCount} appointments to Completed`);
    }
  } catch (error) {
    console.error("Error auto-updating appointments:", error.message);
  }
};

