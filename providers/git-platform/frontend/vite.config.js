import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '100.103.135.11',
    port: 3002,
    proxy: {
      '/api': {
        target: 'http://100.103.135.11:3001',
        changeOrigin: true
      }
    }
  }
});
