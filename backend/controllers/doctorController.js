import Doctor from "../models/doctor.js";
import Appointment from "../models/appointment.js";
import { sendDoctorCreated } from "../services/emailService.js";

// Get all doctors with filters
export const getDoctors = async (req, res) => {
  try {
    const { search, specialization, status } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (specialization && specialization !== "all") query.specialization = specialization;
    if (status && status !== "all") query.status = status;

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const [doctors, total] = await Promise.all([
      Doctor.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Doctor.countDocuments(query)
    ]);
    res.status(200).json({ data: doctors, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Add new doctor
export const addDoctor = async (req, res) => {
  try {
    const { name, email, phone, specialization, availableDays, availableTime, status, channelFee } = req.body;
    const existingEmail = await Doctor.findOne({ email });
    if (existingEmail) return res.status(400).json({ message: `Doctor with email ${email} already exists.` });
    if (phone) {
      const existingPhone = await Doctor.findOne({ phone });
      if (existingPhone) return res.status(400).json({ message: `Doctor with phone number ${phone} already exists.` });
    }
    const doctor = new Doctor({ name, email, phone, specialization, availableDays, availableTime, status, channelFee });
    await doctor.save();
    try {
      await sendDoctorCreated(doctor);
    } catch (emailErr) {
      console.error("Failed to send welcome email:", emailErr.message);
    }
    res.status(201).json({ message: "Doctor added successfully", doctor });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ message: `Duplicate entry: ${field} already exists.` });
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
    const allowed = (({ name, email, phone, specialization, availableDays, availableTime, status, channelFee }) => ({ name, email, phone, specialization, availableDays, availableTime, status, channelFee }))(req.body);
    Object.keys(allowed).forEach(k => allowed[k] === undefined && delete allowed[k]);
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true,
    });

    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    res.status(200).json({ message: "Doctor updated successfully", doctor });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ message: `Duplicate entry: ${field} already exists.` });
    }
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

