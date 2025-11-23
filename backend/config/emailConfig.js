import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail", // or "outlook", "yahoo", etc.
  auth: {
    user: process.env.EMAIL_USER, // your email (from .env)
    pass: process.env.EMAIL_PASS, // app password (not your real password)
  },
});

// Optional: verify transporter on startup
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email transporter connection failed:", error.message);
  } else {
    console.log("✅ Email transporter ready to send messages");
  }
});

export default transporter;
