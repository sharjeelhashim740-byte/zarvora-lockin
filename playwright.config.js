import { defineConfig, devices } from '@playwright/test';

// PW_CHANNEL=chrome runs the Chromium projects in the installed Google Chrome
// (no Playwright browser download needed locally).
const channel = process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {};
const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } };
const phone = { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } };

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    serviceWorkers: 'allow',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...desktop, browserName: 'chromium', ...channel } },
    { name: 'chromium-phone', use: { ...phone, browserName: 'chromium', ...channel } },
    { name: 'webkit-desktop', use: { ...desktop, browserName: 'webkit' } },
    { name: 'webkit-phone', use: { ...phone, browserName: 'webkit' } },
  ],
  webServer: [
    {
      command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      // The Lockin Worker run locally (SQLite stand-in for D1), serving the built app, with a stand-in
      // Google sign-in page and test payments. Only possible on localhost.
      command: 'node worker/dev-server.mjs',
      env: {
        PORT: '4174',
        STATIC_DIR: 'dist',
        DEV_LOGIN: '1',
        PAYMENTS_PROVIDER: 'sandbox',
        ALLOW_TEST_PAYMENTS: '1',
        AI_FAKE: '1',
        TTS_FAKE: '1',
      },
      url: 'http://127.0.0.1:4174/api/health',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
