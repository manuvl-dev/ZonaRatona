import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
    // En desarrollo, /api se redirige al backend Spring Boot (puerto 8080)
    proxy: { '/api': 'http://localhost:8080' },
  },
});
