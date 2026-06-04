// vite.config.js

// Why this file exists:
// Vite needs configuration to know how to build and serve our React app.
// We also configure a proxy here so API calls in development
// are forwarded to our FastAPI backend.

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  
  server: {
    port: 5173,
    
    // Why proxy?
    // In development, React runs on port 5173 and FastAPI on port 8000.
    // Instead of hardcoding http://localhost:8000 in every API call,
    // we proxy /api/* requests to the backend.
    // This also avoids CORS issues in some configurations.
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})