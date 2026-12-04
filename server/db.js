// server/db.js
// A "pool" keeps several MySQL connections open and reuses them.
// It also reconnects by itself if the database drops a connection
// (a single createConnection() does not, so the server would break).
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
    // Cloud databases (like TiDB Cloud) only accept encrypted connections.
  // Set DB_SSL=true online. On your laptop leave it out.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  // Cloud databases (like TiDB Cloud) only accept encrypted connections.
  // Set DB_SSL=true online. On your laptop leave it out.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
});

// .promise() lets us write:  const [rows] = await db.query(...)
module.exports = pool.promise();
