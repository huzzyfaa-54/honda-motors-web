-- ============================================
-- Honda Motors database
-- Run this file once to create all tables.
-- ============================================

CREATE DATABASE IF NOT EXISTS honda_motors;
USE honda_motors;

-- ---------- USERS ----------
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(30)  NOT NULL UNIQUE,
  email      VARCHAR(100) NOT NULL,          -- login codes are sent here (Step 12)
  password   VARCHAR(255) NOT NULL,          -- bcrypt hash, never the real password
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_email (email)
);

-- ---------- VEHICLES ----------
CREATE TABLE IF NOT EXISTS vehicles (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  slug        VARCHAR(20)  NOT NULL UNIQUE,  -- short name used for image files, e.g. 'civic'
  name        VARCHAR(50)  NOT NULL,
  price       INT          NOT NULL,         -- in PKR, stored as a plain number
  description VARCHAR(255) NOT NULL,
  image       VARCHAR(255) NOT NULL,
  engine      VARCHAR(50)  NOT NULL,
  capacity    VARCHAR(20)  NOT NULL,
  horsepower  VARCHAR(20)  NOT NULL,
  is_new      BOOLEAN      DEFAULT FALSE,    -- TRUE = shows in "New Arrivals"
  has_colors  BOOLEAN      DEFAULT FALSE     -- TRUE = has color photos for Build & Price
);

INSERT INTO vehicles (id, slug, name, price, description, image, engine, capacity, horsepower, is_new, has_colors) VALUES
(1, 'civic',  'Civic',  9000000,  'Sleek, efficient, and packed with features.',              '/images/civic.jpg',  '1.8L Turbo',      '5 Seater', '140 hp', FALSE, TRUE),
(2, 'accord', 'Accord', 15500000, 'The ultimate family sedan with a premium feel.',           '/images/accord.jpg', '1.5L VTEC Turbo', '5 Seater', '180 hp', FALSE, FALSE),
(3, 'crv',    'CR-V',   10700000, 'Our most versatile and capable SUV.',                      '/images/crv.jpg',    '2.0L Petrol',     '5 Seater', '113 hp', FALSE, TRUE),
(4, 'pilot',  'Pilot',  13000000, 'Rugged styling with space for up to eight.',               '/images/pilot.jpg',  '3.5L V6',         '8 Seater', '285 hp', FALSE, FALSE),
(5, 'city',   'City',   5000000,  'The premium compact sedan built for the urban lifestyle.', '/images/city.jpg',   '1.5L i-VTEC',     '5 Seater', '118 hp', FALSE, FALSE),
(6, 'hrv',    'HR-V',   7549000,  'Sporty, versatile, and ready for your next adventure.',    '/images/hrv.jpg',    '1.5L i-VTEC',     '5 Seater', '131 hp', FALSE, TRUE),
(7, 'vezel',  'Vezel',  5000000,  'Dynamic crossover styling with premium interior comfort.', '/images/vezel.jpg',  '1.5L e:HEV',      '5 Seater', '160 hp', TRUE,  FALSE),
(8, 'crz',    'CR-Z',   3000000,  'The sporty hybrid coupe designed for pure driving thrill.','/images/crz.jpg',    '1.5L Hybrid',     '2 Seater', '130 hp', TRUE,  FALSE),
(9, 'brv',    'BR-V',   6500000,  'A versatile 7-seater SUV built for family adventures.',    '/images/brv.jpg',    '1.5L i-VTEC',     '7 Seater', '119 hp', TRUE,  FALSE);

-- ---------- TEST DRIVE BOOKINGS (Step 5) ----------
CREATE TABLE IF NOT EXISTS test_drives (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT          NOT NULL,
  vehicle_id     INT          NOT NULL,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(100) NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  preferred_date DATE         NOT NULL,
  status         ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ---------- PRICE QUOTES FROM "BUILD & PRICE" (Step 5) ----------
CREATE TABLE IF NOT EXISTS quote_requests (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT         NOT NULL,
  vehicle_id  INT         NOT NULL,
  color_name  VARCHAR(50) NOT NULL,
  total_price INT         NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ---------- DEALERSHIPS (Step 6) ----------

-- ---------- ONE-TIME LOGIN CODES (Step 12) ----------
CREATE TABLE IF NOT EXISTS login_otps (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          NOT NULL,
  code_hash  VARCHAR(255) NOT NULL,              -- bcrypt hash of the 6-digit code
  attempts   INT          NOT NULL DEFAULT 0,    -- wrong guesses so far
  expires_at DATETIME     NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- DEALERSHIPS (Step 6) ----------
-- Sample data for the project. Replace with real dealerships if you want.
CREATE TABLE IF NOT EXISTS dealerships (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL,
  city    VARCHAR(50)  NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone   VARCHAR(20)  NOT NULL,
  hours   VARCHAR(50)  NOT NULL
);

INSERT INTO dealerships (name, city, address, phone, hours) VALUES
('Honda Gulberg',        'Lahore',     'Main Boulevard, Gulberg III, Lahore',          '042-1111-0001', 'Mon-Sat 9am-7pm'),
('Honda DHA Lahore',     'Lahore',     'Phase 5, DHA, Lahore',                         '042-1111-0002', 'Mon-Sat 9am-7pm'),
('Honda Shahrah-e-Faisal','Karachi',   'Shahrah-e-Faisal, Karachi',                    '021-1111-0003', 'Mon-Sat 10am-8pm'),
('Honda Clifton',        'Karachi',    'Clifton Block 5, Karachi',                     '021-1111-0004', 'Mon-Sat 10am-8pm'),
('Honda Blue Area',      'Islamabad',  'Jinnah Avenue, Blue Area, Islamabad',          '051-1111-0005', 'Mon-Sat 9am-6pm'),
('Honda Saddar',         'Rawalpindi', 'Saddar, Rawalpindi',                           '051-1111-0006', 'Mon-Sat 9am-6pm'),
('Honda University Road','Peshawar',   'University Road, Peshawar',                    '091-1111-0007', 'Mon-Sat 9am-6pm');
