export const invoiceEmail = (invoice, appointment) => {
  return `
    <h2>Invoice for Your Appointment</h2>

    <p>Dear ${appointment.patient?.name},</p>

    <p>Thank you for visiting our clinic. Your invoice details are shown below:</p>

    <table cellpadding="6" cellspacing="0" border="1" style="border-collapse: collapse;">
      <tr>
        <td><strong>Doctor</strong></td>
        <td>${appointment.doctor?.name}</td>
      </tr>
      <tr>
        <td><strong>Appointment Date</strong></td>
        <td>${new Date(appointment.date).toLocaleString("en-US")}</td>
      </tr>
      <tr>
        <td><strong>Invoice Amount</strong></td>
        <td><b>Rs. ${invoice.amount}</b></td>
      </tr>
      <tr>
        <td><strong>Status</strong></td>
        <td>${invoice.status}</td>
      </tr>
    </table>

    <p>If you have any questions, please feel free to contact us.</p>

    <p>Regards,<br/>Your Clinic Team</p>
  `;
};
