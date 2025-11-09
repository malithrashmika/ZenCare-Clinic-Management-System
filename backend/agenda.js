// backend/agenda.js
import Agenda from "agenda";
import { sendEmail } from "./services/emailService.js";
import Appointment from "./models/appointment.js";
import dotenv from "dotenv";

dotenv.config();

// ✅ Connect Agenda to your MongoDB
const agenda = new Agenda({
  db: { address: process.env.MONGO_URI, collection: "agendaJobs" },
});

// 🕐 Define job to send reminder email
agenda.define("send appointment reminder", async (job) => {
  const { appointmentId } = job.attrs.data;

  // ✅ Fetch full appointment and populate doctor + patient
  const appointment = await Appointment.findById(appointmentId).populate("patient doctor");

  if (!appointment) {
    console.error(`❌ Appointment with ID ${appointmentId} not found for reminder.`);
    return;
  }

  if (!appointment.patient?.email) {
    console.error(`❌ Patient email missing for appointment ${appointmentId}`);
    return;
  }

  try {
    await sendEmail({
      to: appointment.patient.email,
      subject: "Appointment Reminder",
      appointment: {
        patientName: appointment.patient.name,
        doctorName: appointment.doctor.name,
        date: appointment.date,
        reason: appointment.reason,
      },
    });


    console.log(`📧 Reminder sent to ${appointment.patient.email} for appointment ${appointmentId}`);
  } catch (error) {
    console.error(`❌ Email send failed for appointment ${appointmentId}: ${error.message}`);
  }
});

// 🕓 Define job to auto-expire missed appointments
agenda.define("expire missed appointments", async () => {
  const now = new Date();
  const expired = await Appointment.updateMany(
    { date: { $lt: now }, status: "Scheduled" },
    { $set: { status: "Expired" } }
  );

  if (expired.modifiedCount > 0) {
    console.log(`⚠️ ${expired.modifiedCount} appointments marked as expired.`);
  }
});

// ✅ Function to start Agenda
export const startAgenda = async () => {
  await agenda.start();
  console.log("✅ Agenda started and running...");
};

// ✅ Function to schedule a reminder
export const scheduleReminder = async (appointmentData) => {
  const { _id, date } = appointmentData;

  if (!_id) {
    console.error("❌ scheduleReminder called without _id");
    return;
  }

  const reminderTime = new Date(date);
  reminderTime.setHours(reminderTime.getHours() - 1); // 1 hour before appointment

  // ✅ Only pass appointmentId (the job will fetch all other info)
  await agenda.schedule(reminderTime, "send appointment reminder", { appointmentId: _id });

  console.log(`🕒 Reminder scheduled for appointment ${_id}`);
};

export default agenda;
