export const appointmentCancelledEmail = (appointment) => `
  <div style="font-family:'Segoe UI',sans-serif;background:#f7f9fb;padding:20px;">
    <div style="max-width:600px;background:white;margin:auto;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.1);padding:20px;">
      <h2 style="color:#1976d2;text-align:center;">Zencare Clinic</h2>
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
      <h3>❌ Appointment Cancelled</h3>
      <p style="font-size:16px;color:#444;">Dear <b>${appointment.patientName}</b>, your appointment with Dr. ${appointment.doctorName} scheduled on <b>${new Date(appointment.date).toLocaleString()}</b> has been cancelled.</p>
      <p style="font-size:15px;color:#555;">You can rebook anytime using our online portal.</p>
      <div style="text-align:center;margin-top:20px;">
        <a href="#" style="background:#1976d2;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">Book New Appointment</a>
      </div>
      <hr style="border:none;border-top:1px solid #eee;margin:30px 0;">
      <p style="text-align:center;color:#777;font-size:14px;">© ${new Date().getFullYear()} Zencare Clinic 🩺</p>
    </div>
  </div>
`;
