import transporter from "../config/emailConfig.js";
import { appointmentReminderEmail } from "../emails/appointmentReminder.js";
import { appointmentCreatedEmail } from "../emails/appointmentCreated.js";
import { appointmentCancelledEmail } from "../emails/appointmentCancelled.js";
import { appointmentRescheduledEmail } from "../emails/appointmentRescheduled.js";
import { appointmentExpiredEmail } from "../emails/appointmentExpired.js";
import { doctorCreatedEmail } from "../emails/doctorCreated.js";
import { patientCreatedEmail } from "../emails/patientCreated.js";

export const sendEmail = async (to, subject, html) => {
  if (!to) {
    console.error("❌ Email send failed: No recipient address provided.");
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Zencare Clinic" <${process.env.EMAIL_USER}>`,
      to: appointment?.patient?.email,   // ✅ CORRECT!
      subject: "Appointment Confirmation – Zencare Clinic",
      html: htmlTemplate(appointment),
    });
    console.log("📧 Email To:", appointment?.patient?.email);
    console.log(`📧 Email sent to ${to} | Subject: ${subject}`);
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
  }
};

// The specialized methods remain the same (just using sendEmail)
export const sendAppointmentReminder = (appointment) =>
  sendEmail(appointment.patientEmail, "Appointment Reminder", appointmentReminderEmail(appointment));

export const sendAppointmentCreated = (appointment) =>
  sendEmail(appointment.patientEmail, "Appointment Confirmation", appointmentCreatedEmail(appointment));

export const sendAppointmentCancelled = (appointment) =>
  sendEmail(appointment.patientEmail, "Appointment Cancelled", appointmentCancelledEmail(appointment));

export const sendAppointmentRescheduled = (appointment) =>
  sendEmail(appointment.patientEmail, "Appointment Rescheduled", appointmentRescheduledEmail(appointment));

export const sendAppointmentExpired = (appointment) =>
  sendEmail(appointment.patientEmail, "Appointment Expired", appointmentExpiredEmail(appointment));

export const sendDoctorCreated = (doctor) =>
  sendEmail(doctor.email, "Welcome to Zencare Clinic", doctorCreatedEmail(doctor));

export const sendPatientCreated = (patient) =>
  sendEmail(patient.email, "Welcome to Zencare Clinic", patientCreatedEmail(patient));
