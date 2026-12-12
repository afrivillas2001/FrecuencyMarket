import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: 'http://127.0.0.1:4329',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'node scripts/run-astro.mjs preview --host 127.0.0.1 --port 4329',
    url: 'http://127.0.0.1:4329',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
