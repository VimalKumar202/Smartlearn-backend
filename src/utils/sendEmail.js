import axios from "axios";

const sendEmail = async (to, subject, text) => {
  try {
    if (!process.env.BREVO_API_KEY || !process.env.SMTP_USER) {
      throw new Error("BREVO_API_KEY or SMTP_USER is missing");
    }

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color:#4CAF50;">📚 SmartLearn</h2>
        <p>${String(text).replace(/\n/g, "<br/>")}</p>
        <hr/>
        <small>This is an automated email from SmartLearn.</small>
      </div>
    `;

    const payload = {
      sender: {
        name: "SmartLearn",
        email: process.env.SMTP_USER
      },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent: text
    };

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      payload,
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("📨 Email sent successfully:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Email sending failed:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export default sendEmail;
