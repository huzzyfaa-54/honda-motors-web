// server/index.js
require('dotenv').config(); // reads the .env file into process.env
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const testDriveRoutes = require('./routes/testDrives');
const quoteRoutes = require('./routes/quotes');
const dealershipRoutes = require('./routes/dealerships');

const app = express();

// Which websites may call this API. Several can be given with commas in .env
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// --- API routes ---
app.use('/api', authRoutes);                   // /api/signup, /api/login, /api/me
app.use('/api/vehicles', vehicleRoutes);       // /api/vehicles, /api/vehicles/:id
app.use('/api/test-drives', testDriveRoutes);  // /api/test-drives, /api/test-drives/mine
app.use('/api/quotes', quoteRoutes);           // /api/quotes, /api/quotes/mine
app.use('/api/dealerships', dealershipRoutes); // /api/dealerships, /api/dealerships/cities

// If any route crashes, answer with a clean message instead of hanging
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(500).json({ message: 'Server error. Please try again.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
