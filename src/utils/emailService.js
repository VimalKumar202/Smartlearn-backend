// src/utils/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Gmail transporter setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your sender email
    pass: process.env.EMAIL_PASS, // app password (not normal password)
  },
});

/**
 * Sends an email
 * @param {string} to - recipient email
 * @param {string} subject - email subject
 * @param {string} html - html content
 */
export const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"SmartLearn System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent successfully to ${to}: ${info.messageId}`);
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
  }
};

export default sendEmail;
