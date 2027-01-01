import { expect } from '@playwright/test';

import { openAsVisitor } from '../support/openAsVisitor';
import { openPageOptions } from '../support/pageOptions';
import { test } from '../support/test';
import { createDesignedBinder } from './createDesignedBinder';
import { expectScreenshot } from './expectScreenshot';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });
    test.beforeEach(({ page }) => createDesignedBinder(page));

    test('shows the studio', async ({ page }) => {
      await page.reload();
      await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();

      await expectScreenshot(page, `studio-${colorScheme}`);
    });

    test('shows the binder', async ({ page }) => {
      await page.getByRole('link', { name: 'Back to binder' }).click();
      await expect(page.getByRole('button', { name: 'Pocket 3, artwork' })).toBeVisible();

      await expectScreenshot(page, `binder-${colorScheme}`);
    });

    test('shows the copy face dialog', async ({ page }) => {
      await page.getByRole('link', { name: 'Back to binder' }).click();
      await expect(page.getByRole('button', { name: 'Pocket 3, artwork' })).toBeVisible();
      await openPageOptions(page);
      await page.getByRole('button', { name: 'Copy face: Leaf 1 · front' }).click();
      const dialog = page.getByRole('dialog', { name: 'Copy face' });
      await expect(dialog).toBeVisible();

      await expect(dialog).toHaveScreenshot(`copy-face-${colorScheme}.png`);
    });

    test('shows a shared binder', async ({ browser, page }) => {
      await page.getByRole('link', { name: 'Back to binder' }).click();
      await page.getByRole('button', { name: 'Share' }).click();
      await page.getByRole('button', { name: 'Create link' }).click();
      const link = page.getByRole('textbox', { name: 'Link', exact: true });
      const visitor = await openAsVisitor(browser, await link.inputValue());
      await expect(visitor.getByRole('img', { name: /artwork$/ }).first()).toBeVisible();

      await expectScreenshot(visitor, `shared-${colorScheme}`);
      await visitor.context().close();
    });
  });
}
