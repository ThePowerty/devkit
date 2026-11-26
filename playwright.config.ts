import { defineConfig, devices } from '@playwright/test';

const basePath = process.env.DEVKIT_BASE_PATH ?? '/devkit/';
const port = process.env.DEVKIT_PORT ?? '4200';
const url = `http://127.0.0.1:${port}${basePath}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  use: {
    ...devices['Desktop Chrome'], baseURL: url, trace: 'retain-on-failure',
    channel: process.env.DEVKIT_BROWSER === 'msedge' ? 'msedge' : undefined,
  },
  webServer: { command: 'node scripts/preview.mjs', url, reuseExistingServer: !process.env.CI },
});
