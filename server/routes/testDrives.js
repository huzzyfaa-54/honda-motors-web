// server/routes/testDrives.js
const express = require('express');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { validateTestDrive } = require('../validate');

const router = express.Router();

// POST /api/test-drives  ->  book a test drive (must be logged in)
router.post('/', requireAuth, async (req, res) => {
  const error = validateTestDrive(req.body);
  if (error) return res.status(400).json({ message: error });

  const { vehicleId, fullName, email, phone, date } = req.body;
  await db.query(
    `INSERT INTO test_drives (user_id, vehicle_id, full_name, email, phone, preferred_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, vehicleId, fullName.trim(), email.trim(), phone.trim(), date]
  );
  res.status(201).json({ message: 'Test drive booked!' });
});

// GET /api/test-drives/mine  ->  my bookings, with the car name (JOIN)
router.get('/mine', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT td.id, v.name AS vehicle_name, DATE_FORMAT(td.preferred_date, '%Y-%m-%d') AS preferred_date, td.status
     FROM test_drives td
     JOIN vehicles v ON v.id = td.vehicle_id
     WHERE td.user_id = ?
     ORDER BY td.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

module.exports = router;
