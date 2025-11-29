import Doctor from "../models/doctor.js";
import Appointment from "../models/appointment.js";

// Convert "09:00 AM" to minutes for comparison
function timeToMinutes(t) {
  const [time, modifier] = t.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export const validateDoctorAvailability = async (doctorId, date) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new Error("Doctor not found");

  // Extract day name from date
  const appointmentDate = new Date(date);
  const dayName = appointmentDate.toLocaleDateString("en-US", { weekday: "long" });

  // Validate day availability
  if (!doctor.availableDays.includes(dayName)) {
    return { valid: false, message: `Doctor is not available on ${dayName}` };
  }

  // Validate time availability
  const [start, end] = doctor.availableTime.split(" - ");
  const availableStart = timeToMinutes(start);
  const availableEnd = timeToMinutes(end);

  const appointmentMinutes =
    appointmentDate.getHours() * 60 + appointmentDate.getMinutes();

  if (appointmentMinutes < availableStart || appointmentMinutes > availableEnd) {
    return {
      valid: false,
      message: `Doctor is available only between ${doctor.availableTime}`,
    };
  }

  // Check overlapping appointments
  const overlap = await Appointment.findOne({
    doctor: doctorId,
    date: appointmentDate,
    status: { $ne: "Cancelled" },
  });

  if (overlap) {
    return {
      valid: false,
      message: "Doctor already has an appointment at this time",
    };
  }

  return { valid: true };
};
