import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "yourgmail@gmail.com",      // ضع بريد Gmail هنا
    pass: "your_app_password_here",   // ضع App Password هنا
  },
  secure: false,
  tls: {
    rejectUnauthorized: false,
  },
});

export default transporter;
