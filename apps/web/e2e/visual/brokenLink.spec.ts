import { expect } from '@playwright/test';

import { test } from '../support/test';
import { expectScreenshot } from './expectScreenshot';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('shows an empty pocket for a link that does not work', async ({ page }) => {
      await page.goto(`/share#${'0'.repeat(64)}`);
      await expect(
        page.getByRole('heading', { name: 'This link does not work' }),
      ).toBeVisible();

      await expectScreenshot(page, `broken-link-${colorScheme}`);
    });
  });
}
