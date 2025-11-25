export const appointmentRescheduledEmail = (appointment) => `
  <div style="font-family:'Segoe UI',sans-serif;background:#f7f9fb;padding:20px;">
    <div style="max-width:600px;background:white;margin:auto;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.1);padding:20px;">
      <h2 style="color:#1976d2;text-align:center;">Zencare Clinic</h2>
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
      <h3>🔁 Appointment Rescheduled</h3>
      <p style="font-size:16px;color:#444;">Dear <b>${appointment.patient.name}</b>, your appointment has been successfully rescheduled.</p>
      <ul style="font-size:15px;color:#333;line-height:1.6;">
        <li><strong>Doctor:</strong> ${appointment.doctor.name}</li>
        <li><strong>New Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>New Time:</strong> ${new Date(appointment.date).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</li>
      </ul>
      <p style="color:#444;">We’ll send you a reminder before your appointment.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:30px 0;">
      <p style="text-align:center;color:#777;font-size:14px;">© ${new Date().getFullYear()} Zencare Clinic 🩺</p>
    </div>
  </div>
`;
