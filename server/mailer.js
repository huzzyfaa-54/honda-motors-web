// server/mailer.js
// Sends emails through Gmail (or any SMTP server) using nodemailer.
const nodemailer = require('nodemailer');

const smtpReady = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
const port = Number(process.env.SMTP_PORT || 465);

const transporter = smtpReady
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465, // port 465 = encrypted from the start
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      pool: true, // keep the connection to Gmail open and reuse it: later emails go out faster
    })
  : null;

async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    // Online (Vercel) we must have real email, so stop with an error.
    if (process.env.VERCEL) throw new Error('SMTP_USER / SMTP_PASS are not set');
    // On your laptop without email set up: print the email in the server terminal instead.
    console.log(`\n----- EMAIL (not sent, SMTP not set up) -----\nTo: ${to}\nSubject: ${subject}\n\n${text}\n---------------------------------------------\n`);
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text, // plain version, for email apps that don't show HTML
    html,
  });
}

// Simple branded layout shared by both emails
function layout(title, body) {
  return `
  <div style="font-family:Arial,sans-serif;background:#f4f4f5;padding:24px">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden">
      <div style="background:#111111;color:#ffffff;padding:16px 24px;font-size:20px;font-weight:bold;letter-spacing:3px">HONDA</div>
      <div style="padding:24px;color:#111111;line-height:1.5">
        <h2 style="margin-top:0">${title}</h2>
        ${body}
      </div>
      <div style="padding:12px 24px;color:#71717a;font-size:12px;border-top:1px solid #e4e4e7">
        Honda Motors student project. If you didn't expect this email, you can ignore it.
      </div>
    </div>
  </div>`;
}

function sendWelcomeEmail(to, username) {
  return sendMail({
    to,
    subject: 'Welcome to Honda Motors',
    text: `Hi ${username},\n\nYour Honda Motors account was created.\nEach time you log in, we'll email you a 6-digit code to confirm it's you.\n\nHonda Motors`,
    html: layout(
      `Welcome, ${username}!`,
      `<p>Your Honda Motors account was created.</p>
       <p>Each time you log in, we'll email you a <strong>6-digit code</strong> to confirm it's really you.</p>`
    ),
  });
}

function sendOtpEmail(to, username, code, minutes) {
  return sendMail({
    to,
    subject: `${code} is your Honda Motors login code`,
    text: `Hi ${username},\n\nYour login code is: ${code}\nIt expires in ${minutes} minutes.\n\nIf you didn't try to log in, change your password.\n\nHonda Motors`,
    html: layout(
      'Your login code',
      `<p>Hi ${username}, use this code to finish logging in:</p>
       <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f4f4f5;padding:12px;text-align:center;border-radius:6px">${code}</p>
       <p>It expires in <strong>${minutes} minutes</strong>. Never share it with anyone.</p>
       <p style="color:#71717a">If you didn't try to log in, someone may know your password. Please change it.</p>`
    ),
  });
}

module.exports = { sendWelcomeEmail, sendOtpEmail };