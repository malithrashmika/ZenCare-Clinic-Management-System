import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import morgan from "morgan";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { startAgenda, stopAgenda } from "./agenda.js";
import routes from "./routes/index.js";

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes("CHANGE_ME") || process.env.JWT_SECRET.length < 32) {
  console.error("FATAL: JWT_SECRET must be set to a strong random value (openssl rand -hex 32). Current value is weak/placeholder.");
  if (process.env.NODE_ENV === "production") process.exit(1);
}
if (!process.env.REFRESH_SECRET || process.env.REFRESH_SECRET.includes("CHANGE_ME") || process.env.REFRESH_SECRET.length < 32) {
  console.error("FATAL: REFRESH_SECRET must be set to a strong random value.");
  if (process.env.NODE_ENV === "production") process.exit(1);
}
const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5050;
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:3000").split(",");
app.use(helmet({ contentSecurityPolicy: false, hsts: { maxAge: 31536000, includeSubDomains: true }, crossOriginEmbedderPolicy: false }));
app.use(cookieParser());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error("Not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  Object.defineProperty(req, "query", {
    value: req.query,
    writable: true,
    enumerable: true,
    configurable: true
  });
  next();
});
app.use(mongoSanitize());
app.use(hpp());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false });
app.use("/api", limiter);
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.use("/api", routes);
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  const status = err.status || 500;
  const message = status === 500 && process.env.NODE_ENV === "production" ? "Internal server error" : err.message || "Internal server error";
  res.status(status).json({ message });
});
const server = app.listen(PORT, "0.0.0.0", async () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API Base URL: http://localhost:${PORT}/api`);
  try {
    await connectDB();
    console.log("Database connected");
    await startAgenda();
    console.log("Agenda started");
  } catch (err) {
    console.error("Startup error:", err.message);
  }
});
const shutdown = async (sig) => {
  console.log(`\n${sig} received, shutting down gracefully...`);
  server.close(async () => {
    try { await stopAgenda(); } catch {}
    try { await mongoose.disconnect(); } catch {}
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
