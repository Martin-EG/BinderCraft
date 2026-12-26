import { expect } from '@playwright/test';

import { openScene } from '../support/openScene';
import { placeCatalogCard } from '../support/placeCatalogCard';
import { test } from '../support/test';
import { createBinder } from './createBinder';

test.skip(({ isMobile }) => isMobile, 'The cover is the same on every screen');

test('shows the same cover in the library and in 3D', async ({ page }) => {
  await createBinder(page, 'Compact 4');
  await placeCatalogCard(page, 1);
  await page.getByRole('button', { name: 'Cover', exact: true }).click();
  await page.getByRole('radio', { name: 'Gold' }).check();
  await page.getByRole('radio', { name: /4\/102/ }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  const scene = await openScene(page);
  await page.getByRole('button', { name: 'Close binder' }).click();
  await expect(scene).toHaveScreenshot('cover-closed.png');

  await page.getByRole('link', { name: 'My binders' }).click();
  const cover = page.getByRole('link', { name: 'Open Trade night' });
  await expect(cover.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  await expect(cover).toHaveScreenshot('cover-library.png');
});
