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
      required: false,
      default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    },
    availableTime: {
      type: String, // Example: "09:00 AM - 05:00 PM"
      required: false,
      default: "09:00 AM - 05:00 PM"
    },
    status: {
      type: String,
      enum: ["Active", "On Leave"],
      default: "Active",
    },
    channelFee: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    versionKey: false,
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

export default mongoose.model("Doctor", doctorSchema);
