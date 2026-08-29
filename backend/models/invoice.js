import mongoose from "mongoose";

const InvoiceSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true, index: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
  doctorChannelFee: { type: Number, required: true },
  totalAmount: { type: Number, required: true, default: 0 },
  status: { type: String, enum: ["Pending", "Paid"], default: "Pending" }
}, { 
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
});

export default mongoose.model("Invoice", InvoiceSchema);

