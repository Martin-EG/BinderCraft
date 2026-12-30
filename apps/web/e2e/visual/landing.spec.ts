import { expect, test } from '@playwright/test';

import { expectScreenshot } from './expectScreenshot';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('shows the landing page', async ({ page }) => {
      await page.goto('/beta');
      await page
        .getByRole('img', { name: /^An open 3D binder/ })
        .scrollIntoViewIfNeeded();
      await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
      await expect(page.getByRole('contentinfo')).toBeVisible();

      await expectScreenshot(page, `landing-${colorScheme}`);
    });
  });
}
