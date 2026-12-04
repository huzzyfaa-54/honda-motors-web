// server/routes/vehicles.js
const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/vehicles  ->  all cars
router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM vehicles ORDER BY id');
  res.json(rows);
});

// GET /api/vehicles/3  ->  one car
router.get('/:id', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Vehicle not found.' });
  res.json(rows[0]);
});

module.exports = router;
