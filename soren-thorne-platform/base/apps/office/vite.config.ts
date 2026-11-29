import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { devLoginRoute } from '../../scripts/dev-login.ts';

export default defineConfig({
  plugins: [react(), devLoginRoute('/office/dev-login')],
  preview: { port: Number(process.env.OFFICE_PORT ?? 5175) },
  server: {
    port: Number(process.env.OFFICE_PORT ?? 5175),
    proxy: { '/api': 'http://127.0.0.1:' + (process.env.API_PORT ?? 4000) },
  },
});
