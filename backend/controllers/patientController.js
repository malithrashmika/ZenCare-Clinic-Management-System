import Patient from "../models/patient.js";

// Get all patients
export const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.status(200).json(patients);
  } catch(error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new patient
export const addPatient = async (req, res) => {
  try {
    const existingPatient = await Patient.findOne({ phone: req.body.phone });
    if (existingPatient) {
      return res.status(400).json({ message: "Patient already exists" });
    }
    const patient = new Patient(req.body);
    await patient.save();
    await sendPatientCreated(patient);
    res.status(201).json({ message: "Patient added successfully", patient });
  } catch(error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Duplicate entry detected" });
    }
    res.status(400).json({ message: error.message });
  }
};

export const getPatientById = async (req, res) => {
  try{
    const patient = await Patient.findById(req.params.id);
    if(!patient) return res.status(404).json({ message: "Patient not found" });
    res.status(200).json(patient);
  } catch(error) {
    res.status(500).json({ message: error.message });
  }
};