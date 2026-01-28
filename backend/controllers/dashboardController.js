import Patient from "../models/patient.js";
import Appointment from "../models/appointment.js";
import Doctor from "../models/doctor.js";
import Invoice from "../models/invoice.js";

export const getDashboardStats = async (req, res) => {
  try {
    const totalPatients = await Patient.countDocuments();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await Appointment.countDocuments({
      date: { $gte: today, $lt: tomorrow }
    });

    // Simple revenue calculation (sum of all invoices)
    const unpaidInvoices = await Invoice.find({ status: "Unpaid" });
    const pendingBills = unpaidInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

    const completedVisits = await Appointment.countDocuments({ status: "Completed" });
    const activeDoctors = await Doctor.countDocuments(); // Assume all doctors are active for now

    res.json({
      totalPatients,
      todayAppointments,
      pendingBills,
      completedVisits,
      activeDoctors,
      trends: {
        patients: 12, // Placeholder
        appointments: 5, // Placeholder
        revenue: -2.5, // Placeholder
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
