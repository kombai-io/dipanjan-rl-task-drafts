import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { devLoginRoute } from '../../scripts/dev-login.ts';

export default defineConfig({
  plugins: [react(), devLoginRoute('/account/dev-login')],
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom/client', 'react-router-dom'] } },
    },
  },
  preview: { port: Number(process.env.WEB_PORT ?? 5173) },
  server: {
    port: Number(process.env.WEB_PORT ?? 5173),
    proxy: { '/api': 'http://127.0.0.1:' + (process.env.API_PORT ?? 4000) },
  },
  publicDir: '../../public',
});
