import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = {
  sendMail: () => Promise.resolve({ messageId: "stub" }),
  verify: (cb) => cb(null, true)
};

// Optional: verify transporter on startup
/*
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email transporter connection failed:", error.message);
  } else {
    console.log("✅ Email transporter ready to send messages");
  }
});
*/

export default transporter;
