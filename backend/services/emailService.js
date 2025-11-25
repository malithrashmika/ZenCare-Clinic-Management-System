import transporter from "../config/emailConfig.js";
import { appointmentReminderEmail } from "../emails/appointmentReminder.js";
import { appointmentCreatedEmail } from "../emails/appointmentCreated.js";
import { appointmentCompletedEmail } from "../emails/appointmentCompleted.js";
import { appointmentCancelledEmail } from "../emails/appointmentCancelled.js";
import { appointmentRescheduledEmail } from "../emails/appointmentRescheduled.js";
import { appointmentExpiredEmail } from "../emails/appointmentExpired.js";
import { doctorCreated } from "../emails/doctorCreated.js";
import { patientCreated } from "../emails/patientCreated.js";
import { invoiceEmail } from "../emails/invoiceEmail.js";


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
  sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Cancelled",
    html: appointmentCancelledEmail(appointment)
  });

export const sendAppointmentCompleted = async (appointment) => {
  if (!appointment.patient?.email) return;

  await sendEmail({
    to: appointment.patient.email,
    subject: "Thank you for visiting Zencare Clinic",
    html: appointmentCompletedEmail(appointment),
  });

  console.log(`📧 Completed email sent to ${appointment.patient.email}`);
};

export const sendAppointmentRescheduled = (appointment) =>
  sendEmail({
    to:appointment.patient.email,
    subject:"Appointment Rescheduled",
    html:appointmentRescheduledEmail(appointment)
  });

export const sendAppointmentExpired = (appointment) =>
  sendEmail({
    to: appointment.patient.email,
    subject: "Appointment Expired",
    html: appointmentExpiredEmail(appointment)
  });

export const sendDoctorCreated = (doctor) =>
  sendEmail({
    to:doctor.email,
    subject: "Welcome to Zencare Clinic",
    html: doctorCreated(doctor)
  });
export const sendPatientCreated = (patient) =>
  sendEmail({
    to: patient.email,
    subject: "Welcome to Zencare Clinic",
    html: patientCreated(patient)
  });
export const sendUserCreated = (user) =>
  sendEmail({
    to:user.email,
    subject:"Welcome to Zencare Clinic",
    html: userCreated(user)
  });

export const sendInvoiceEmail = async (invoice, appointment) => {
  if (!appointment?.patient?.email) {
    console.error("❌ No patient email found for invoice");
    return;
  }

  await sendEmail({
    to: appointment.patient.email,
    subject: "Your Appointment Invoice",
    html: invoiceEmail(invoice, appointment),
  });

  console.log(`📧 Invoice email sent to ${appointment.patient.email}`);
};
