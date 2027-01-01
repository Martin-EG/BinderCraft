import { defineConfig, devices } from '@playwright/test';

import { appPort, supabaseUrl } from './e2e/support/config';

const environment = {
  NEXT_DIST_DIR: '.next-e2e',
  NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-key',
  BENCHMARK_ENABLED: '1',
  SUPPORT_EMAIL: 'support@example.com',
  OPERATOR_NAME: 'BinderCraft test operator',
};
const channel = process.env.PLAYWRIGHT_CHANNEL;
const channelOption = channel ? { channel } : {};

export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/visual/**',
  globalSetup: './e2e/support/startSupabase.ts',
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${appPort}`, trace: 'retain-on-failure' },
  webServer: {
    command: `pnpm build && pnpm start --port ${appPort}`,
    env: environment,
    timeout: 120_000,
    url: `http://localhost:${appPort}`,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...channelOption } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...channelOption } },
  ],
});
