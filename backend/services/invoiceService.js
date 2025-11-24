import Invoice from "../models/invoice.js";
import { sendEmail } from "./emailService.js";
import { invoiceEmail } from "../emails/invoiceEmail.js";

export const createInvoiceForAppointment = async (appointment) => {
  // Ensure required values exist
  if (!appointment?.patient || !appointment?.doctor) {
    throw new Error("Appointment missing required data");
  }

  const invoice = await Invoice.create({
    appointment: appointment._id,
    patient: appointment.patient._id,
    doctor: appointment.doctor._id,
    totalAmount: appointment.fee || 0,
  });

  //  Send Invoice email to patient
  if (appointment.patient.email) {
    await sendEmail({
      to: appointment.patient.email,
      subject: "Your Invoice",
      html: invoiceEmail(appointment, invoice),
    });

    console.log(
      `📧 Invoice emailed to ${appointment.patient.email}`
    );
  }

  return invoice;
};
