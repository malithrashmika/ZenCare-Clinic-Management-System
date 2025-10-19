import Patient from "../models/patient.js";

// Get all patients
export const getPatients = async (req, res) => {
  const patients = await Patient.find();
  res.json(patients);
};

// Add new patient
export const addPatient = async (req, res) => {
  try {
    const patient = new Patient(req.body);
    const saved = await patient.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
