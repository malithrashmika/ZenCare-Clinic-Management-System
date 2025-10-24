import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import routes from "./routes/index.js";
import cron from "node-cron";
import { autoExpireAppointments } from "./controllers/appointmentController.js";


dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.send("Clinic API is running...");
});

// Routes
app.use("/", routes);

import "./cron/appointmentCron.js";

// 🕒 Schedule auto-expire check
cron.schedule("0 * * * *", () => {
  console.log("⏰ Running auto-expiry check...");
  autoExpireAppointments();
});

// Run once on server start
autoExpireAppointments();


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
