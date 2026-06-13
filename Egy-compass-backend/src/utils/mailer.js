// ─────────────────────────────────────────────────────────────────────────────
// Brevo HTTP API — works on Railway AND locally (no SMTP ports needed)
// Free: 300 emails/day, sends to any email address, no domain required.
// Set BREVO_API_KEY in your .env and Railway environment variables.
// ─────────────────────────────────────────────────────────────────────────────

const sendMail = async ({ to, subject, html }) => {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: process.env.EMAIL_FROM_NAME || 'Egy-Compass',
        email: process.env.BREVO_SENDER_EMAIL || 'mohamedshawki0909@gmail.com',
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('Brevo error:', JSON.stringify(data));
    throw new Error(data.message || 'Failed to send email via Brevo');
  }

  console.log('Email sent via Brevo, messageId:', data.messageId);
  return data;
};

module.exports = { sendMail };

// ─────────────────────────────────────────────────────────────────────────────
// OLD NODEMAILER / GMAIL SMTP (blocked on Railway — kept for reference only)
// ─────────────────────────────────────────────────────────────────────────────
//
// const nodemailer = require('nodemailer');
// const transporter = nodemailer.createTransport({
//   host: process.env.EMAIL_HOST || 'smtp.gmail.com',
//   port: Number(process.env.EMAIL_PORT) || 587,
//   secure: false,
//   auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
// });
// const sendMail = async ({ to, subject, html }) => {
//   const info = await transporter.sendMail({
//     from: `"${process.env.EMAIL_FROM_NAME || 'eg-compass'}" <${process.env.EMAIL_USER}>`,
//     to, subject, html,
//   });
//   return info;
// };
// module.exports = { sendMail };