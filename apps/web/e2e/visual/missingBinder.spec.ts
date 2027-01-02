import { expect } from '@playwright/test';

import { test } from '../support/test';
import { expectScreenshot } from './expectScreenshot';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('shows an empty pocket for a binder that is not there', async ({ page }) => {
      await page.goto('/binders/missing');
      await expect(page.getByRole('heading', { name: 'Binder not found' })).toBeVisible();

      await expectScreenshot(page, `missing-binder-${colorScheme}`);
    });
  });
}
