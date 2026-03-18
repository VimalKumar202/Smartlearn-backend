// src/utils/sendEmail.js
import nodemailer from "nodemailer";

// ✅ Create transporter ONCE (not every request)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ✅ Verify only once on server start
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP Connection Error:", error.message);
  } else {
    console.log("✅ SMTP Server is ready to send emails");
  }
});

const sendEmail = async (to, subject, text) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn("⚠️ SMTP not configured. Skipping email.");
      return;
    }

    const mailOptions = {
      from: `"SmartLearn" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
          <h2 style="color:#4CAF50;">📚 SmartLearn</h2>
          <p>${text.replace(/\n/g, "<br/>")}</p>
          <hr/>
          <small>This is an automated email from SmartLearn.</small>
        </div>
      `,
      text,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`📨 Email sent to ${to} | ID: ${info.messageId}`);
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
  }
};

export default sendEmail;