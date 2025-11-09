// backend/services/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async ({ to, subject, text, appointment }) => {
  try {
    // 🩺 Build a nice HTML template
    const html = `
      <div style="font-family: 'Segoe UI', sans-serif; background-color: #f7f9fb; padding: 20px;">
        <div style="max-width: 600px; background-color: white; margin: auto; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 20px;">
          <div style="text-align: center;">
            <h2 style="color: #1976d2;">Clinic Management System</h2>
            <p style="color: #555;">Your trusted healthcare partner</p>
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <h3 style="color: #333;">📅 Appointment Reminder</h3>
          <p style="font-size: 16px; color: #444;">Dear <strong>${appointment?.patientName || "Patient"}</strong>,</p>
          <p style="font-size: 16px; color: #444;">
            This is a friendly reminder for your upcoming appointment.
          </p>
          <ul style="font-size: 15px; color: #333; line-height: 1.6;">
            <li><strong>Doctor:</strong> ${appointment?.doctorName || "Your Doctor"}</li>
            <li><strong>Date:</strong> ${new Date(appointment?.date).toLocaleDateString()}</li>
            <li><strong>Time:</strong> ${new Date(appointment?.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</li>
            <li><strong>Reason:</strong> ${appointment?.reason || "General Consultation"}</li>
          </ul>
          <p style="font-size: 16px; color: #444;">Please arrive 10 minutes early to ensure a smooth check-in process.</p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="#" style="background-color: #1976d2; color: white; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: bold;">View Appointment</a>
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="text-align: center; color: #777; font-size: 14px;">
            © ${new Date().getFullYear()} Clinic Management System<br>
            123 Main Street, Colombo | clinic@example.com
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"Clinic Management" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: text || "You have an upcoming appointment reminder.",
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully to:", to);
  } catch (error) {
    console.error("❌ Email send failed:", error.message);
  }
};