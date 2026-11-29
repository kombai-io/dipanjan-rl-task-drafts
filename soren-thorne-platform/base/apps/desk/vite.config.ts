import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { devLoginRoute } from '../../scripts/dev-login.ts';

export default defineConfig({
  plugins: [react(), devLoginRoute('/desk/dev-login')],
  preview: { port: Number(process.env.DESK_PORT ?? 5174) },
  server: {
    port: Number(process.env.DESK_PORT ?? 5174),
    proxy: { '/api': 'http://127.0.0.1:' + (process.env.API_PORT ?? 4000) },
  },
});
