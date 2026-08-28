import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
  },
  // Playwright levanta el frontend (vite) y espera a que responda en :5173.
  // El frontend proxiea /api -> http://localhost:3000 (backend en docker),
  // así que el e2e ejerce la UI real contra el backend y Postgres reales.
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60000,
  },
});
