// server/routes/dealerships.js
const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/dealerships            ->  all dealerships
// GET /api/dealerships?city=Lahore ->  only Lahore
router.get('/', async (req, res) => {
  const { city } = req.query;
  if (city) {
    const [rows] = await db.query('SELECT * FROM dealerships WHERE city = ? ORDER BY name', [city]);
    return res.json(rows);
  }
  const [rows] = await db.query('SELECT * FROM dealerships ORDER BY city, name');
  res.json(rows);
});

// GET /api/dealerships/cities  ->  ["Islamabad", "Karachi", ...] for the dropdown
router.get('/cities', async (req, res) => {
  const [rows] = await db.query('SELECT DISTINCT city FROM dealerships ORDER BY city');
  res.json(rows.map((row) => row.city));
});

module.exports = router;
