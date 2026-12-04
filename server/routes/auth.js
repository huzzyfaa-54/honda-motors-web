// server/routes/auth.js
// Signup, login and "who am I?" routes.
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { validateSignup } = require('../validate');

const router = express.Router();

// POST /api/signup  ->  create a new account
router.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  const error = validateSignup(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
    res.status(201).json({ message: 'Account created! Please log in.' });
  } catch (err) {
    // MySQL error code when the UNIQUE username already exists
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'That username is already taken.' });
    }
    throw err; // any other error goes to the error handler in index.js
  }
});

// POST /api/login  ->  check password and give back a token
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Please enter your username and password.' });
  }

  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  const user = rows[0];

  // Same message for "no user" and "wrong password", so attackers can't guess usernames
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong username or password.' });
  }

  // The token is a signed "ID card" the browser sends back on every request
  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, user: { id: user.id, username: user.username } });
});

// GET /api/me  ->  who is logged in? (needs a token)
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
