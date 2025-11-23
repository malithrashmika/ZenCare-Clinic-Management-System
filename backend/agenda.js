import Agenda from "agenda";
import dotenv from "dotenv";
import { sendEmail } from "./services/emailService.js";
import Appointment from "./models/appointment.js";
import Doctor from "./models/doctor.js";
import Patient from "./models/patient.js";

// Import HTML generators
import { appointmentReminderEmail } from "./emails/appointmentReminder.js";
import { appointmentCreatedEmail } from "./emails/appointmentCreated.js";
import { appointmentCancelledEmail } from "./emails/appointmentCancelled.js";
import { appointmentRescheduledEmail } from "./emails/appointmentRescheduled.js";
import { appointmentExpiredEmail } from "./emails/appointmentExpired.js";
import { patientCreatedEmail } from "./emails/patientCreated.js";
import { doctorCreatedEmail } from "./emails/doctorCreated.js";

dotenv.config();

// Connect Agenda
const agenda = new Agenda({
  db: { address: process.env.MONGO_URI, collection: "agendaJobs" },
});

// ========== JOB DEFINITIONS ==========

// Appointment Reminder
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

// Appointment Created
agenda.define("send appointment created email", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");
  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Confirmation",
    html: appointmentCreatedEmail(appointment),
  });
});

// Appointment Cancelled
agenda.define("send appointment cancelled email", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");
  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Cancelled",
    html: appointmentCancelledEmail(appointment),
  });
});

// Appointment Rescheduled
agenda.define("send appointment rescheduled email", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");
  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Rescheduled",
    html: appointmentRescheduledEmail(appointment),
  });
});

// Appointment Expired
agenda.define("send appointment expired email", async (job) => {
  const { appointmentId } = job.attrs.data;
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");
  if (!appointment || !appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Missed Appointment Notification",
    html: appointmentExpiredEmail(appointment),
  });
});

// New Patient Welcome
agenda.define("send new patient welcome email", async (job) => {
  const { patientId } = job.attrs.data;
  const patient = await Patient.findById(patientId);
  if (!patient?.email) return;

  await sendEmail({
    to: patient.email,
    subject: "Welcome to Zencare Clinic",
    html: patientCreatedEmail(patient),
  });
});

// New Doctor Welcome
agenda.define("send new doctor welcome email", async (job) => {
  const { doctorId } = job.attrs.data;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.email) return;

  await sendEmail({
    to: doctor.email,
    subject: "Welcome to Zencare Clinic",
    html: doctorCreatedEmail(doctor),
  });
});

// ========== STARTUP & HELPERS ==========

export const startAgenda = async () => {
  await agenda.start();
  console.log("✅ Agenda started and running...");
};

// Helpers to schedule specific emails
export const scheduleAppointmentReminder = (appointment) =>
  agenda.schedule(new Date(appointment.date) - 60 * 60 * 1000, "send appointment reminder", { appointmentId: appointment._id });

export const scheduleAppointmentCreatedEmail = (appointment) =>
  agenda.now("send appointment created email", { appointmentId: appointment._id });

export const scheduleAppointmentCancelledEmail = (appointment) =>
  agenda.now("send appointment cancelled email", { appointmentId: appointment._id });

export const scheduleAppointmentRescheduledEmail = (appointment) =>
  agenda.now("send appointment rescheduled email", { appointmentId: appointment._id });

export const scheduleAppointmentExpiredEmail = (appointment) =>
  agenda.now("send appointment expired email", { appointmentId: appointment._id });

export const schedulePatientWelcomeEmail = (patient) =>
  agenda.now("send new patient welcome email", { patientId: patient._id });

export const scheduleDoctorWelcomeEmail = (doctor) =>
  agenda.now("send new doctor welcome email", { doctorId: doctor._id });

export default agenda;
