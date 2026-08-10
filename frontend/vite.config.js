import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
    proxy: {
      // Convex local backend (http://127.0.0.1:3210) is only reachable inside
      // the sandbox. Visitors opening the preview through Freebuff load the app
      // from a public origin; the Convex client connects to /api over HTTP +
      // WebSocket, so route that path through the Vite dev server (which the
      // platform proxy already exposes) to the local backend. HMR stays off.
      '/api': {
        target: 'http://127.0.0.1:3210',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
