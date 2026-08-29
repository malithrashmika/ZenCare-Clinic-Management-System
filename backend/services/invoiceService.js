import Invoice from "../models/invoice.js";
import Appointment from "../models/appointment.js";
import { sendInvoiceEmail } from "./emailService.js";

export const createInvoiceForAppointment = async (appointment) => {
    console.log("Creating invoice for appointment:", appointment._id);
    console.log("Appointment:", appointment);
  try {
    const populated =
      appointment.patient && appointment.doctor
        ? appointment
        : await Appointment.findById(appointment._id).populate("patient doctor");
    const existing = await Invoice.findOne({ appointment: populated._id });
    if (existing) return existing;
    const doctorChannelFee = populated.doctor?.channelFee || 1000;
    const totalCost = doctorChannelFee;
    const invoice = new Invoice({
      appointment: appointment._id,
      patient: appointment.patient?._id,
      doctor: appointment.doctor?._id,
      doctorChannelFee: doctorChannelFee,
      totalAmount: totalCost,
      dateIssued: new Date(),
      status: "Pending",
    });
    const savedInvoice = await invoice.save();
    console.log("Invoice created:", savedInvoice._id);
    await sendInvoiceEmail(savedInvoice, populated);
    return savedInvoice;
  } catch (error) {
    console.error("createInvoiceForAppointment error:", error);
    throw new Error("Invoice creation failed");
  }
};
