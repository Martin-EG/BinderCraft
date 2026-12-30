import { expect } from '@playwright/test';

import { test } from '../support/test';
import { expectScreenshot } from './expectScreenshot';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('shows an empty pocket for an unknown address', async ({ page }) => {
      await page.goto('/nothing-here');
      await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

      await expectScreenshot(page, `not-found-${colorScheme}`);
    });
  });
}
