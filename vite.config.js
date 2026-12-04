import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // allow phones on the same Wi-Fi to open the site
    // Any request to /api/... is forwarded to the Express server on this laptop.
    // So the browser (or phone) only ever talks to port 5173: no CORS, no firewall for 5000.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
