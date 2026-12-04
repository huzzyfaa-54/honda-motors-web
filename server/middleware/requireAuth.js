// server/middleware/requireAuth.js
// Put this in front of any route that needs a logged-in user.
// It reads the token from the "Authorization: Bearer <token>" header.
const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Please log in first.' });
  }

  try {
    // If the token is valid, we get back { id, username } that we put in it at login.
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next(); // go on to the real route
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}

module.exports = requireAuth;
