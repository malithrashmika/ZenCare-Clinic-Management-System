import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: Number,
    gender: String,
    phone: String,
    address: String,
    medicalHistory: String,
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);
