import { defineConfig } from '@playwright/test';

import baseConfig from './playwright.config';

const tolerance = { maxDiffPixels: 50, threshold: 0.05 };

export default defineConfig(baseConfig, {
  testDir: './e2e/visual',
  testIgnore: [],
  retries: 0,
  snapshotPathTemplate: '{testDir}/screenshots/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: tolerance, toMatchSnapshot: tolerance },
  use: { contextOptions: { reducedMotion: 'reduce' } },
});
