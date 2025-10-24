import cron from "node-cron";
import Appointment from "../models/appointment.js";
import { sendEmail } from "../services/emailService.js";

// ⏰ Every hour check for reminders and expired appointments
cron.schedule("0 * * * *", async () => {
  const now = new Date();
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

  console.log("🕒 Running appointment cron job...");

  // 1️⃣ Send reminders 1 hour before appointment
  const upcomingAppointments = await Appointment.find({
    date: { $lte: oneHourLater, $gte: now },
    status: "Pending",
  });

  for (const appt of upcomingAppointments) {
    await sendEmail(
      appt.patientEmail,
      "Appointment Reminder",
      `<h3>Hi ${appt.patientName},</h3>
       <p>This is a reminder for your appointment with Dr. ${appt.doctorName} at <b>${appt.time}</b>.</p>
       <p>Please arrive on time. Thank you!</p>`
    );
  }

  // 2️⃣ Expire missed appointments (time already passed)
  const expiredAppointments = await Appointment.find({
    date: { $lt: now },
    status: "Pending",
  });

  for (const appt of expiredAppointments) {
    appt.status = "Expired";
    await appt.save();

    await sendEmail(
      appt.patientEmail,
      "Appointment Expired",
      `<h3>Hi ${appt.patientName},</h3>
       <p>Your appointment with Dr. ${appt.doctorName} on ${appt.date} has expired since it was not attended.</p>`
    );
  }
});
