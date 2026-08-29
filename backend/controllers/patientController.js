import Patient from "../models/patient.js";
import { sendPatientCreated } from "../services/emailService.js";

// Get all patients with filters
export const getPatients = async (req, res) => {
  try {
    const { search, gender, status } = req.query;
    let query = {};
    if (search) {
      const esc = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { name: { $regex: esc, $options: "i" } },
        { phone: { $regex: esc, $options: "i" } },
        { email: { $regex: esc, $options: "i" } },
      ];
    }
    if (gender && gender !== "all") query.gender = gender;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const [patients, total] = await Promise.all([
      Patient.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Patient.countDocuments(query)
    ]);
    res.status(200).json({ data: patients, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Add new patient
export const addPatient = async (req, res) => {
  try {
    console.log("Receiving patient data:", req.body);
    const { name, phone, dateOfBirth, gender, address } = req.body;
    
    if (!name || !phone || !dateOfBirth || !gender || !address) {
      return res.status(400).json({ message: "Missing required fields: name, phone, dateOfBirth, gender, and address are required." });
    }

    const existingPhone = await Patient.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({ message: `A patient with the phone number ${phone} already exists.` });
    }

    if (req.body.email) {
      const existingEmail = await Patient.findOne({ email: req.body.email });
      if (existingEmail) {
        return res.status(400).json({ message: `A patient with the email ${req.body.email} already exists.` });
      }
    }

    // Auto-calculate age from dateOfBirth if not provided
    let finalAge = req.body.age;
    if (!finalAge && dateOfBirth) {
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      finalAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        finalAge--;
      }
    }

    const allowedCreate = (({ name, phone, email, dateOfBirth, gender, address, notes, status }) => ({ name, phone, email, dateOfBirth, gender, address, notes, status }))(req.body);
    const patient = new Patient({ ...allowedCreate, age: finalAge });
    await patient.save();
    
    try {
      await sendPatientCreated(patient);
    } catch (emailErr) {
      console.error("Failed to send welcome email:", emailErr.message);
    }

    res.status(201).json({ message: "Patient added successfully", patient });
  } catch (error) {
    console.error("Error adding patient:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ message: `Duplicate entry: ${field} already exists.` });
    }
    res.status(400).json({ message: error.message });
  }
};

//Delete patient
export const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.status(200).json({ message: "Patient deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get patient by ID
export const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update patient
export const updatePatient = async (req, res) => {
  try {
    const allowed = (({ name, phone, email, dateOfBirth, gender, address, notes, status, age }) => ({ name, phone, email, dateOfBirth, gender, address, notes, status, age }))(req.body);
    Object.keys(allowed).forEach(k => allowed[k] === undefined && delete allowed[k]);
    const patient = await Patient.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true,
    });
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.status(200).json({ message: "Patient updated successfully", patient });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ message: `Duplicate entry: ${field} already exists.` });
    }
    res.status(400).json({ message: error.message });
  }
};