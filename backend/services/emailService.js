import transporter from "../config/emailConfig.js";
import { appointmentReminderEmail } from "../emails/appointmentReminder.js";
import { appointmentCreatedEmail } from "../emails/appointmentCreated.js";
import { appointmentCancelledEmail } from "../emails/appointmentCancelled.js";
import { appointmentRescheduledEmail } from "../emails/appointmentRescheduled.js";
import { appointmentExpiredEmail } from "../emails/appointmentExpired.js";
import { doctorCreatedEmail } from "../emails/doctorCreated.js";
import { patientCreatedEmail } from "../emails/patientCreated.js";


export const sendEmail = async ({to, subject, html}) => {
  if (!to) {
    console.error("❌ Email send failed: No recipient address provided.");
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Zencare Clinic" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log(`📧 Email sent to ${to} | Subject: ${subject}`);
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
  }
};

// Specialized email senders

export const sendAppointmentReminder = (appointment) =>
  sendEmail(
    appointment.patient.email,
    "Appointment Reminder",
    appointmentReminderEmail(appointment)
  );

export const sendAppointmentCreated =async (appointment) =>{
  if (!appointment || !appointment.patient?.email) return;
    console.log(appointment.patient.email,appointment.doctor.email);
  await sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Confirmation",
    html: appointmentCreatedEmail(appointment),
  });
};

export const sendAppointmentCancelled = (appointment) =>
  sendEmail(
    appointment.patient.email,
    "Appointment Cancelled",
    appointmentCancelledEmail(appointment)
  );

export const sendAppointmentRescheduled = (appointment) =>
  sendEmail(
    appointment.patient.email,
    "Appointment Rescheduled",
    appointmentRescheduledEmail(appointment)
  );

export const sendAppointmentExpired = (appointment) =>
  sendEmail(
    appointment.patient.email,
    "Appointment Expired",
    appointmentExpiredEmail(appointment)
  );

export const sendDoctorCreated = (doctor) =>
  sendEmail(
    doctor.email,
    "Welcome to Zencare Clinic",
    doctorCreatedEmail(doctor)
  );

export const sendPatientCreated = (patient) =>
  sendEmail(
    patient.email,
    "Welcome to Zencare Clinic",
    patientCreatedEmail(patient)
  );
