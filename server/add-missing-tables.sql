-- ============================================
-- Adds the 3 tables from Steps 5 and 6 to an existing honda_motors database.
-- Safe to run more than once: it never touches users or vehicles.
-- ============================================
USE honda_motors;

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

CREATE TABLE IF NOT EXISTS dealerships (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL,
  city    VARCHAR(50)  NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone   VARCHAR(20)  NOT NULL,
  hours   VARCHAR(50)  NOT NULL
);

-- Start the sample dealerships fresh, so running this twice doesn't add them twice
DELETE FROM dealerships;

INSERT INTO dealerships (name, city, address, phone, hours) VALUES
('Honda Gulberg',        'Lahore',     'Main Boulevard, Gulberg III, Lahore',          '042-1111-0001', 'Mon-Sat 9am-7pm'),
('Honda DHA Lahore',     'Lahore',     'Phase 5, DHA, Lahore',                         '042-1111-0002', 'Mon-Sat 9am-7pm'),
('Honda Shahrah-e-Faisal','Karachi',   'Shahrah-e-Faisal, Karachi',                    '021-1111-0003', 'Mon-Sat 10am-8pm'),
('Honda Clifton',        'Karachi',    'Clifton Block 5, Karachi',                     '021-1111-0004', 'Mon-Sat 10am-8pm'),
('Honda Blue Area',      'Islamabad',  'Jinnah Avenue, Blue Area, Islamabad',          '051-1111-0005', 'Mon-Sat 9am-6pm'),
('Honda Saddar',         'Rawalpindi', 'Saddar, Rawalpindi',                           '051-1111-0006', 'Mon-Sat 9am-6pm'),
('Honda University Road','Peshawar',   'University Road, Peshawar',                    '091-1111-0007', 'Mon-Sat 9am-6pm');

SHOW TABLES;
