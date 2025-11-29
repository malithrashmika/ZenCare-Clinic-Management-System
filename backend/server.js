import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import {startAgenda} from "./agenda.js";
import routes from "./routes/index.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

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
app.use("/api/invoices", invoiceRoutes);
app.use("/api/auth", authRoutes);



// Connect DB and start Agenda
connectDB();

// ✅ Start Agenda
startAgenda();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
