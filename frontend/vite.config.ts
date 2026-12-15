import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // host: true so the Vite dev server is reachable from outside the
    // Docker container (see ../docker-compose.yml).
    host: true,
    port: 5173,
  },
  // maplibre-gl loads its renderer in a Web Worker; excluding it from
  // dependency pre-bundling avoids a dev-only "Worker failed to load" error.
  optimizeDeps: {
    exclude: ["maplibre-gl"],
  },
})
