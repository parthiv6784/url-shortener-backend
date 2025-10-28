import nodemailer from "nodemailer";
export const sendEmail = async (to, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,  
      port: process.env.SMTP_PORT || 587,
      secure: false, 
      auth: {
        user: process.env.SMTP_USER,  
        pass: process.env.SMTP_PASS,    
      },
    });
    const mailOptions = {
      from: `"ShortURL App" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
