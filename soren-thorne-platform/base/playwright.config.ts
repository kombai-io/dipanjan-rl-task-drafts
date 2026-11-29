import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: '.local/browser-results',
  reporter: 'list',
  use: {
    viewport: { width: 1440, height: 960 },
    launchOptions: { executablePath: process.env.ST_CHROMIUM },
  },
});
