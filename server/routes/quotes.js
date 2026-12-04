// server/routes/quotes.js
// "Send to Dealer" from the Build & Price page.
const express = require('express');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// Extra cost of each paint color in PKR. Keep in sync with Configurator.jsx.
const PAINT_PRICES = {
  'Platinum White Pearl': 0,
  'Crystal Black Pearl': 75000,
  'Rallye Red': 75000,
  'Aegean Blue Metallic': 75000,
};

// POST /api/quotes  ->  save a price quote (must be logged in)
router.post('/', requireAuth, async (req, res) => {
  const { vehicleId, colorName } = req.body;
  if (!vehicleId || !(colorName in PAINT_PRICES)) {
    return res.status(400).json({ message: 'Please choose a model and a color.' });
  }

  // Never trust a price sent by the browser: work it out here from the database.
  const [rows] = await db.query('SELECT price FROM vehicles WHERE id = ?', [vehicleId]);
  if (rows.length === 0) return res.status(404).json({ message: 'Vehicle not found.' });
  const totalPrice = rows[0].price + PAINT_PRICES[colorName];

  await db.query(
    'INSERT INTO quote_requests (user_id, vehicle_id, color_name, total_price) VALUES (?, ?, ?, ?)',
    [req.user.id, vehicleId, colorName, totalPrice]
  );
  res.status(201).json({ message: 'Sent! A dealer will contact you with your quote.' });
});

// GET /api/quotes/mine  ->  my saved quotes
router.get('/mine', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT q.id, v.name AS vehicle_name, q.color_name, q.total_price
     FROM quote_requests q
     JOIN vehicles v ON v.id = q.vehicle_id
     WHERE q.user_id = ?
     ORDER BY q.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

module.exports = router;
