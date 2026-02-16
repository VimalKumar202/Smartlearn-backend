// src/utils/sendEmail.js
import nodemailer from "nodemailer";

const sendEmail = async (to, subject, text) => {
  try {
    // ✅ Create a Gmail transporter with secure and verified configuration
    const transporter = nodemailer.createTransport({
      service: "gmail", // tells Nodemailer to use Gmail
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // use true for port 465
      auth: {
        user: process.env.SMTP_USER, // your Gmail address
        pass: process.env.SMTP_PASS, // your App Password
      },
      tls: {
        rejectUnauthorized: false, // prevent SSL issues
      },
    });

    // ✅ Verify the SMTP connection before sending
    await transporter.verify();
    console.log("✅ Gmail SMTP connection verified successfully");

    // ✅ Email content (HTML + fallback text)
    const mailOptions = {
      from: `"SmartLearn" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html: `
        <div style="font-family:Arial, sans-serif; color:#333;">
          <h2>📚 Welcome to SmartLearn</h2>
          <p>${text}</p>
          <hr>
          <small>This is an automated email from SmartLearn.</small>
        </div>
      `,
      text, // fallback plain text
    };

    // ✅ Send the email
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${to}: ${info.messageId}`);

  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
  }
};

export default sendEmail;
