// server/routes/auth.js
// Signup, login (password + emailed code, or a trusted device) and "who am I?" routes.
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { waitUntil } = require('@vercel/functions');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { validateSignup } = require('../validate');
const { sendWelcomeEmail, sendOtpEmail } = require('../mailer');

const router = express.Router();

const OTP_MINUTES = 10;         // a code works for 10 minutes
const MAX_ATTEMPTS = 5;         // after 5 wrong codes, the code is thrown away
const RESEND_SECONDS = 60;      // a new code can be asked for once a minute
const TRUST_DAYS = 30;          // "don't ask again on this device" lasts 30 days

// --- small helpers ---

// "ali.huzaifa@gmail.com"  ->  "al*********@gmail.com"  (so we don't show the full address)
function maskEmail(email) {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

// Fast, safe hash for the 6-digit code. It uses our secret key, so a leaked
// database alone isn't enough to work out the code. (bcrypt was slower for no real gain here.)
function hashCode(code) {
  return crypto.createHmac('sha256', process.env.JWT_SECRET).update(code).digest('hex');
}

// Plain SHA-256 for the long random device token
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Compare two hashes without leaking timing information
function sameHash(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

// The login "ID card" (same as before)
function makeToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Run a task (like sending an email) AFTER the answer has gone back to the browser.
// On Vercel, waitUntil keeps the function alive until the task is done.
function inBackground(task) {
  waitUntil(task);
}

// --- routes ---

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

  // Answer right away; the welcome email is sent in the background
  inBackground(
    sendWelcomeEmail(email, username).catch((err) => console.error('Welcome email failed:', err.message))
  );

  res.status(201).json({ message: 'Account created! We sent you a welcome email. Please log in.' });
});

// POST /api/login  ->  step 1: check the password.
//   Trusted device?  -> log in straight away.
//   Otherwise        -> email a 6-digit code.
router.post('/login', async (req, res) => {
  const login = (req.body.username || '').trim(); // username OR email
  const password = req.body.password || '';
  const deviceToken = req.body.deviceToken || '';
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

  // Is this browser trusted by THIS user, and not expired? Then no code is needed.
  if (deviceToken) {
    const [trusted] = await db.query(
      'SELECT id FROM trusted_devices WHERE user_id = ? AND token_hash = ? AND expires_at > NOW()',
      [user.id, hashToken(deviceToken)]
    );
    if (trusted.length > 0) {
      return res.json({ token: makeToken(user), user: { id: user.id, username: user.username } });
    }
  }

  // Don't send a new code more than once a minute
  const [recent] = await db.query(
    'SELECT id FROM login_otps WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? SECOND)',
    [user.id, RESEND_SECONDS]
  );
  if (recent.length > 0) {
    return res.status(429).json({ message: 'We just sent you a code. Please wait a minute before asking for a new one.' });
  }

  // Make a random 6-digit code. We only save its hash.
  const code = crypto.randomInt(100000, 1000000).toString();

  await db.query('DELETE FROM login_otps WHERE user_id = ?', [user.id]); // only the newest code works
  await db.query(
    'INSERT INTO login_otps (user_id, code_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [user.id, hashCode(code), OTP_MINUTES]
  );

  // Send the email in the background, so the code screen appears instantly.
  // If sending fails, remove the code so "Send a new code" works straight away.
  inBackground(
    sendOtpEmail(user.email, user.username, code, OTP_MINUTES).catch(async (err) => {
      console.error('OTP email failed:', err.message);
      await db.query('DELETE FROM login_otps WHERE user_id = ?', [user.id]);
    })
  );

  // No token yet! The browser must send the code to /api/login/verify first.
  res.json({ otpRequired: true, username: user.username, email: maskEmail(user.email) });
});

// POST /api/login/verify  ->  step 2: check the code, then give the token.
//   If "trust this device" was ticked, also give a device token for next time.
router.post('/login/verify', async (req, res) => {
  const username = (req.body.username || '').trim();
  const code = String(req.body.code || '').trim();
  const rememberDevice = req.body.rememberDevice === true;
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

  if (!sameHash(hashCode(code), row.code_hash)) {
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

  const user = { id: row.id, username: row.username };
  const result = { token: makeToken(user), user };

  // "Don't ask for a code again on this device"
  if (rememberDevice) {
    const deviceToken = crypto.randomBytes(32).toString('hex'); // 64 random characters
    await db.query(
      'INSERT INTO trusted_devices (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
      [row.id, hashToken(deviceToken), TRUST_DAYS]
    );
    result.deviceToken = deviceToken; // the browser keeps this; the database only has its hash
  }

  res.json(result);
});

// GET /api/me  ->  who is logged in? (needs a token)
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;