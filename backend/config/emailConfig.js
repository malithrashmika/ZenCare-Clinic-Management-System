import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = {
  sendMail: () => Promise.resolve({ messageId: "stub" }),
  verify: (cb) => cb(null, true)
};

export default transporter;
