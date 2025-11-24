import Agenda from "agenda";
import dotenv from "dotenv";
import { sendEmail } from "./services/emailService.js";
import Appointment from "./models/appointment.js";

import { appointmentReminderEmail } from "./emails/appointmentReminder.js";
import { appointmentExpiredEmail } from "./emails/appointmentExpired.js";

dotenv.config();

// Connect Agenda
const agenda = new Agenda({
  db: { address: process.env.MONGO_URI, collection: "agendaJobs" },
});

// ================== JOB DEFINITIONS ==================

// Appointment Reminder (1 hour before appointment)
agenda.define("send appointment reminder", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");

  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Reminder",
    html: appointmentReminderEmail(appointment),
  });

  console.log(`📧 Reminder sent to ${appointment.patient.email}`);
});

// Appointment Expired (after appointment date passes)
agenda.define("send appointment expired email", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");

  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Missed Appointment Notification",
    html: appointmentExpiredEmail(appointment),
  });

  console.log(`📧 Expired email sent to ${appointment.patient.email}`);
});

// ================== STARTUP ==================
export const startAgenda = async () => {
  await agenda.start();
  console.log("✅ Agenda started and running...");
};

// ================== HELPERS TO SCHEDULE EMAILS ==================

// Schedule reminder 1 hour before appointment
export const scheduleAppointmentReminder = (appointment) => {
  const reminderTime = new Date(appointment.date).getTime() - 60 * 60 * 1000;
  if (reminderTime > Date.now()) {
    agenda.schedule(reminderTime, "send appointment reminder", { appointmentId: appointment._id });
  }
};


// Schedule expired email exactly at appointment time + some buffer if needed
export const scheduleAppointmentExpiredEmail = (appointment) =>
  agenda.schedule(new Date(appointment.date).getTime() + 5 * 60 * 1000, "send appointment expired email", {
    appointmentId: appointment._id,
  });

export default agenda;
