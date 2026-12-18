import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Forward /api/* to Flask unchanged (Flask routes also start with /api).
      // 127.0.0.1 instead of "localhost": newer Node versions may resolve localhost
      // to the IPv6 address ::1, while Flask listens on IPv4 127.0.0.1.
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
})
