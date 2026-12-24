import { defineConfig, devices } from '@playwright/test';

import { storybookPort } from './e2e/support/config';
import baseConfig from './playwright.config';

const tolerance = { maxDiffPixels: 50, threshold: 0.05 };
const componentTests = '**/components.spec.ts';
const storybookUrl = `http://localhost:${storybookPort}`;

export default defineConfig(baseConfig, {
  testDir: './e2e/visual',
  testIgnore: [],
  retries: 0,
  snapshotPathTemplate: '{testDir}/screenshots/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: tolerance, toMatchSnapshot: tolerance },
  use: { contextOptions: { reducedMotion: 'reduce' } },
  webServer: {
    command: `pnpm build:storybook && pnpm preview:storybook --port ${storybookPort}`,
    cwd: '../../shared',
    timeout: 120_000,
    url: storybookUrl,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', testIgnore: componentTests },
    { name: 'mobile', testIgnore: componentTests },
    {
      name: 'components',
      testMatch: componentTests,
      // Components are small, so a small change must fail too.
      expect: { toHaveScreenshot: { maxDiffPixels: 0, threshold: 0.01 } },
      use: {
        ...devices['Desktop Chrome'],
        baseURL: storybookUrl,
        viewport: { height: 360, width: 640 },
      },
    },
  ],
});
