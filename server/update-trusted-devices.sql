-- ============================================
-- Step 13: "Don't ask for a code again on this device"
-- Run this ONCE on each database.
-- ============================================
USE honda_motors;

-- One row per trusted browser. We store only a hash of the device's secret token.
CREATE TABLE IF NOT EXISTS trusted_devices (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT      NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,   -- SHA-256 of the token saved in the browser
  expires_at DATETIME NOT NULL,          -- trust ends after 30 days
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

SHOW TABLES;