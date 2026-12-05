// server/routes/auth.js
// Signup, login (password + emailed code) and "who am I?" routes.
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { validateSignup } = require('../validate');
const { sendWelcomeEmail, sendOtpEmail } = require('../mailer');

const router = express.Router();

const OTP_MINUTES = 10;     // a code works for 10 minutes
const MAX_ATTEMPTS = 5;     // after 5 wrong codes, the code is thrown away
const RESEND_SECONDS = 60;  // a new code can be asked for once a minute

// "ali.huzaifa@gmail.com"  ->  "al*********@gmail.com"  (so we don't show the full address)
function maskEmail(email) {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

// POST /api/signup  ->  create a new account and send a welcome email
router.post('/signup', async (req, res) => {
  const error = validateSignup(req.body);
  if (error) return res.status(400).json({ message: error });

  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();

  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await db.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [
      username,
      email,
      hashedPassword,
    ]);
  } catch (err) {
    // A UNIQUE column already has this value
    if (err.code === 'ER_DUP_ENTRY') {
      const message = err.message.includes('uniq_email')
        ? 'An account with this email already exists.'
        : 'That username is already taken.';
      return res.status(409).json({ message });
    }
    throw err;
  }

  // The account is saved. If the welcome email fails, we still let them in.
  try {
    await sendWelcomeEmail(email, username);
  } catch (err) {
    console.error('Welcome email failed:', err.message);
  }

  res.status(201).json({ message: 'Account created! We sent you a welcome email. Please log in.' });
});

// POST /api/login  ->  step 1: check the password, then email a 6-digit code
router.post('/login', async (req, res) => {
  const login = (req.body.username || '').trim(); // username OR email
  const password = req.body.password || '';
  if (!login || !password) {
    return res.status(400).json({ message: 'Please enter your username and password.' });
  }

  const [rows] = await db.query('SELECT * FROM users WHERE username = ? OR email = ?', [
    login,
    login.toLowerCase(),
  ]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong username or password.' });
  }

  // Don't send a new code more than once a minute
  const [recent] = await db.query(
    'SELECT id FROM login_otps WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? SECOND)',
    [user.id, RESEND_SECONDS]
  );
  if (recent.length > 0) {
    return res.status(429).json({ message: 'We just sent you a code. Please wait a minute before asking for a new one.' });
  }

  // Make a random 6-digit code. We only save its hash, like a password.
  const code = crypto.randomInt(100000, 1000000).toString();
  const codeHash = await bcrypt.hash(code, 10);

  await db.query('DELETE FROM login_otps WHERE user_id = ?', [user.id]); // only the newest code works
  await db.query(
    'INSERT INTO login_otps (user_id, code_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [user.id, codeHash, OTP_MINUTES]
  );

  try {
    await sendOtpEmail(user.email, user.username, code, OTP_MINUTES);
  } catch (err) {
    console.error('OTP email failed:', err.message);
    await db.query('DELETE FROM login_otps WHERE user_id = ?', [user.id]); // so they can try again right away
    return res.status(500).json({ message: 'We could not send the code email. Please try again.' });
  }

  // No token yet! The browser must send the code to /api/login/verify first.
  res.json({ otpRequired: true, username: user.username, email: maskEmail(user.email) });
});

// POST /api/login/verify  ->  step 2: check the code, then give the token
router.post('/login/verify', async (req, res) => {
  const username = (req.body.username || '').trim();
  const code = String(req.body.code || '').trim();
  if (!username || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Please enter the 6-digit code from your email.' });
  }

  // JOIN: the user together with their current code. still_valid is 1 if the code hasn't expired.
  const [rows] = await db.query(
    `SELECT u.id, u.username, o.id AS otp_id, o.code_hash, o.attempts, (o.expires_at > NOW()) AS still_valid
     FROM users u
     JOIN login_otps o ON o.user_id = u.id
     WHERE u.username = ?`,
    [username]
  );
  const row = rows[0];

  if (!row) {
    return res.status(400).json({ message: 'No code found. Please log in again to get a new one.' });
  }
  if (!row.still_valid) {
    await db.query('DELETE FROM login_otps WHERE id = ?', [row.otp_id]);
    return res.status(400).json({ message: 'This code has expired. Please log in again to get a new one.' });
  }

  if (!(await bcrypt.compare(code, row.code_hash))) {
    const triesLeft = MAX_ATTEMPTS - row.attempts - 1;
    if (triesLeft <= 0) {
      await db.query('DELETE FROM login_otps WHERE id = ?', [row.otp_id]);
      return res.status(429).json({ message: 'Too many wrong codes. Please log in again to get a new one.' });
    }
    await db.query('UPDATE login_otps SET attempts = attempts + 1 WHERE id = ?', [row.otp_id]);
    return res.status(401).json({ message: `Wrong code. ${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left.` });
  }

  // Correct! A code works only once, so delete it.
  await db.query('DELETE FROM login_otps WHERE id = ?', [row.otp_id]);

  const token = jwt.sign({ id: row.id, username: row.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: row.id, username: row.username } });
});

// GET /api/me  ->  who is logged in? (needs a token)
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;