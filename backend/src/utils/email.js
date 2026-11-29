import nodemailer from 'nodemailer';

export async function sendEmail({ to, subject, text }) {
  if (!process.env.EMAIL_HOST) return;
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined
  });
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text });
}
