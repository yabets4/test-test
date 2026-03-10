import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [ tailwindcss(), react()],
  server: {
    // listen on all addresses so the dev server is reachable from other devices on the LAN
    host: true,
    // default Vite port; you can change this if it's already in use
    port: 5173,
  },
})
