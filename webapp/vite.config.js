import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Large libraries change rarely, so browsers can cache them separately
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/database'],
          mqtt: ['mqtt'],
        },
      },
    },
  },
})
