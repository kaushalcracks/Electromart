// server/utils/emailService.js
const nodemailer = require('nodemailer');

const sendEmail = async (toEmail, subject, htmlContent) => {
  try {
    let transporter = nodemailer.createTransport({
      service: 'gmail', // You can configure other services or direct SMTP here
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Your Gmail app password
      },
    });

    const mailOptions = {
      from: '"ElectroMart" 2022.vedant.dhoke@ves.ac.in', // Use a more professional "from" address
      to: toEmail,
      subject: subject,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${toEmail}`);
  } catch (error) {
    console.error(`Error sending email to ${toEmail}:`, error);
    // Depending on your application, you might want to log this more robustly
    // or notify an admin, but typically, payment success shouldn't fail due to email.
  }
};

module.exports = { sendEmail };