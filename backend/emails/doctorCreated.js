export const doctorCreatedEmail = (doctor) => `
  <div style="font-family:'Segoe UI',sans-serif;background:#f7f9fb;padding:20px;">
    <div style="max-width:600px;background:white;margin:auto;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.1);padding:20px;">
      <h2 style="color:#1976d2;text-align:center;">Zencare Clinic</h2>
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
      <h3>👨‍⚕️ Welcome, Dr. ${doctor.name}!</h3>
      <p style="font-size:16px;color:#444;">We’re excited to have you on board at <b>Zencare Clinic</b>.</p>
      <p style="font-size:15px;color:#555;">Your doctor profile has been successfully created. You can now start managing your appointments and patients.</p>
      <div style="text-align:center;margin-top:20px;">
        <a href="#" style="background:#1976d2;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">Go to Dashboard</a>
      </div>
      <hr style="border:none;border-top:1px solid #eee;margin:30px 0;">
      <p style="text-align:center;color:#777;font-size:14px;">© ${new Date().getFullYear()} Zencare Clinic 🩺</p>
    </div>
  </div>
`;
