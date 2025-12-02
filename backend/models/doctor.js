import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialization: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    availableDays: {
      type: [String], // Example: ["Monday", "Wednesday", "Friday"]
      required: true,
    },
    availableTime: {
      type: String, // Example: "09:00 AM - 05:00 PM"
      required: true,
    },
    channelFee: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { versionKey: false, timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);
