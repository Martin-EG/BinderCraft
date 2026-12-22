import { defineConfig, devices } from '@playwright/test';

const port = 3100;
const channel = process.env.PLAYWRIGHT_CHANNEL;
const channelOption = channel ? { channel } : {};

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: {
    command: `pnpm start --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...channelOption } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...channelOption } },
  ],
});
