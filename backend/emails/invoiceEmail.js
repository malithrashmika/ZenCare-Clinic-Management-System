export const invoiceEmail = (invoice, appointment) => {
  return `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <h2 style="color: #0a7cff;">Clinic Invoice</h2>

      <p>Dear <strong>${appointment.patient?.name}</strong>,</p>

      <p>Thank you for visiting our clinic. Below are the official invoice details for your recent appointment:</p>

      <table cellpadding="8" cellspacing="0" border="1" 
        style="border-collapse: collapse; width: 100%; margin-top: 10px;">

        <tr style="background: #f5f5f5;">
          <td><strong>Invoice Number</strong></td>
          <td>${invoice._id}</td>
        </tr>

        <tr>
          <td><strong>Invoice Date</strong></td>
          <td>${new Date(invoice.createdAt).toLocaleString("en-US")}</td>
        </tr>

        <tr style="background: #f5f5f5;">
          <td><strong>Patient Name</strong></td>
          <td>${appointment.patient?.name}</td>
        </tr>

        <tr>
          <td><strong>Doctor</strong></td>
          <td>${appointment.doctor?.name}</td>
        </tr>

        <tr style="background: #f5f5f5;">
          <td><strong>Appointment Date</strong></td>
          <td>${new Date(appointment.date).toLocaleString("en-US")}</td>
        </tr>

        <tr>
          <td><strong>Doctor Channel Fee</strong></td>
          <td>Rs. ${invoice.doctorChannelFee}</td>
        </tr>

        <tr style="background: #f5f5f5;">
          <td><strong>Total Amount</strong></td>
          <td><strong style="color: #0a7cff;">Rs. ${invoice.totalAmount}</strong></td>
        </tr>

        <tr>
          <td><strong>Payment Status</strong></td>
          <td>${invoice.status}</td>
        </tr>

      </table>

      <p style="margin-top: 20px;">
        If you have any questions about this invoice, feel free to contact us.
      </p>

      <p>Regards,<br/><strong>Your Clinic Team</strong></p>
    </div>
  `;
};
