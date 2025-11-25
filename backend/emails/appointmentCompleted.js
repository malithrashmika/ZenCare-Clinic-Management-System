export const appointmentCompletedEmail = (appointment) => `
  <h3>Thank you, ${appointment.patient.name}!</h3>
  <p>Your appointment with Dr. ${appointment.doctor.name} on ${appointment.date.toLocaleString()} has been marked as completed.</p>
  <p>We appreciate your visit!</p>
`;
