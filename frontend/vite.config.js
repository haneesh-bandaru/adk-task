import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/topics': 'http://localhost:8080',
      '/ag-ui': 'http://localhost:8080',
      '/chat': 'http://localhost:8080',
    },
  },
});
