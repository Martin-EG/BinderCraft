import { expect } from '@playwright/test';

import { openScene } from '../support/openScene';
import { placeCatalogCard } from '../support/placeCatalogCard';
import { test } from '../support/test';
import { coverFace } from './coverFace';
import { createBinder } from './createBinder';

const size = { columns: 2, rows: 2 };

test.skip(({ isMobile }) => isMobile, 'The scene is the same on every screen');

test('bends a page and shows its back', async ({ page }) => {
  await createBinder(page, 'Compact 4');
  await coverFace(page, size);
  await page.getByRole('button', { name: 'Next' }).click();
  await coverFace(page, size);
  await expect(page.getByText('Spread 1 of')).toBeVisible();
  const scene = await openScene(page);
  await expect(scene).toHaveScreenshot('page-flat.png');

  const box = await scene.boundingBox();
  if (!box) throw new Error('Expected a scene');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.78, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.58, y, { steps: 8 });
  await expect(scene).toHaveScreenshot('page-bent.png');

  await page.mouse.move(box.x + box.width * 0.3, y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText('Spread 2 of')).toBeVisible();
  await expect(scene).toHaveScreenshot('page-turned.png');
});

test('shows protectors in a toploader binder', async ({ page }) => {
  await createBinder(page, 'Toploader 4');
  await placeCatalogCard(page, 1);
  await coverFace(page, size);

  await expect(await openScene(page)).toHaveScreenshot('toploader.png');
});
