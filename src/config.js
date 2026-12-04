// src/config.js
// Where the backend is.
// - On your laptop (npm run dev): leave VITE_API_URL empty. Requests go to /api/...
//   and Vite forwards them to the server on port 5000 (see vite.config.js).
// - Online (Vercel): set VITE_API_URL to your server's address, e.g. https://my-server.onrender.com
export const API_BASE_URL = import.meta.env.VITE_API_URL || '';
