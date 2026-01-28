import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { startAgenda } from "./agenda.js";
import routes from "./routes/index.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// Simple CORS
app.use(cors({
  origin: true,
  credentials: true
}));


app.use(express.json());

// Basic Request Logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

// API Routes
app.use("/api", routes);

// Start Server and then DB
app.listen(PORT, "0.0.0.0", async () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  
  try {
    await connectDB();
    console.log("✅ Database connected");
    await startAgenda();
    console.log("✅ Agenda started");
  } catch (err) {
    console.error("❌ Startup error:", err.message);
  }
});
