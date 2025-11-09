// jobs/appointmentJobs.js
import Appointment from "../models/appointment.js";
import { sendEmail } from "../services/emailService.js";
import Patient from "../models/patient.js";

export const defineAppointmentJobs = (agenda) => {
  // Automatically expire missed appointments
  agenda.define("expire old appointments", async () => {
    const now = new Date();

    // Find expired appointments
    const expiredAppointments = await Appointment.find({
      date: { $lt: now },
      status: "Scheduled",
    }).populate("patient");

    if (expiredAppointments.length > 0) {
      for (const appt of expiredAppointments) {
        appt.status = "Expired";
        await appt.save();

        // Send email to patient
        await sendEmail(
          appt.patient.email,
          "Your Appointment Has Expired",
          `
            <h3>Hello ${appt.patient.name},</h3>
            <p>Your appointment scheduled for <strong>${appt.date.toDateString()}</strong> has expired as you didn’t check in.</p>
            <p>Please contact us to reschedule.</p>
            <br><p>– Clinic Team</p>
          `
        );
      }

      console.log(`✅ ${expiredAppointments.length} appointments marked as expired and emails sent.`);
    } else {
      console.log("No expired appointments found.");
    }
  });
};
