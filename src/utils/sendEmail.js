import nodemailer from "nodemailer";

const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error("❌ SMTP verify error:", error);
  } else {
    console.log("✅ SMTP server is ready to send emails");
  }
});

const sendEmail = async (to, subject, text) => {
  try {
    if (!SMTP_USER || !SMTP_PASS) {
      throw new Error("SMTP_USER or SMTP_PASS is missing");
    }

    const mailOptions = {
      from: `"SmartLearn" <${SMTP_USER}>`,
      to,
      subject,
      text,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color:#4CAF50;">📚 SmartLearn</h2>
          <p>${String(text).replace(/\n/g, "<br/>")}</p>
          <hr/>
          <small>This is an automated email from SmartLearn.</small>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📨 Email sent to ${to} | Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("❌ Email sending failed FULL:", error);
    throw error;
  }
};

export default sendEmail;
