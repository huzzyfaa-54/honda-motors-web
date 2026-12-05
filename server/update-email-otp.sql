-- ============================================
-- Step 12: email + OTP login
-- Run this ONCE, after deleting all users (Step 12a).
-- ============================================
USE honda_motors;

-- 1. Every account now has an email address (must be unique)
ALTER TABLE users ADD COLUMN email VARCHAR(100) NOT NULL AFTER username;
ALTER TABLE users ADD UNIQUE INDEX uniq_email (email);

-- 2. One-time login codes. Only a hash of the code is stored, never the code itself.
CREATE TABLE IF NOT EXISTS login_otps (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          NOT NULL,
  code_hash  VARCHAR(255) NOT NULL,
  attempts   INT          NOT NULL DEFAULT 0,  -- wrong guesses so far
  expires_at DATETIME     NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

DESCRIBE users;
SHOW TABLES;