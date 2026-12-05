// server/validate.js
// Small helper functions that check user input.
// Each one returns an error message (string), or null if everything is fine.

function validateSignup({ username, email, password }) {
  if (!username || !email || !password) return 'Username, email and password are required.';
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return 'Username must be 3-20 characters: letters, numbers or _ only.';
  }
  if (email.length > 100 || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

function validateTestDrive({ vehicleId, fullName, email, phone, date }) {
  if (!vehicleId || !fullName || !email || !phone || !date) return 'Please fill in every field.';
  if (fullName.trim().length < 3) return 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Please enter a valid email address.';
  if (!/^(\+92|0)3\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
    return 'Please enter a valid Pakistani mobile number, e.g. 03001234567.';
  }
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  if (date < today) return 'The test drive date cannot be in the past.';
  return null;
}

module.exports = { validateSignup, validateTestDrive };
