import Patient from "../models/patient.js";
import { sendPatientCreated } from "../services/emailService.js";

// Get all patients with filters
export const getPatients = async (req, res) => {
  try {
    const { search, gender, status } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (gender && gender !== "all") query.gender = gender;
    // Note: status is not in the patient model I saw, but if it's added later, this will work.
    // For now, let's just stick to what's in the schema.

    const patients = await Patient.find(query).sort({ createdAt: -1 });
    res.status(200).json(patients);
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

    const patient = new Patient({
      ...req.body,
      age: finalAge
    });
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
    const patient = await Patient.findByIdAndUpdate(req.params
      .id, req.body, {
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