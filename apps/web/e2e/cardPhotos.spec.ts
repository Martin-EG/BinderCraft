import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { closeCards, openCards } from './support/cardSheet';
import { placeCard } from './support/placeCard';
import { test } from './support/test';

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });

const createPhoto = async (page: Page): Promise<Buffer> => {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1600;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.fillStyle = 'rgb(120, 90, 60)';
    context.fillRect(0, 0, 1200, 1600);
    context.fillStyle = 'rgb(30, 160, 90)';
    context.fillRect(285, 360, 630, 880);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
};

const readCorner = (page: Page) =>
  button(page, 'Pocket 1, Snapshot')
    .locator('img')
    .evaluate((image: HTMLImageElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(image, 0, 0);
      return [...(context?.getImageData(20, 20, 1, 1).data ?? [])].slice(0, 3);
    });

const isGreen = ([red = 0, green = 0]: number[]) => green > red + 60;

test('adds, crops, places, edits and deletes a card photo', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Photos');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await button(page, 'Create binder').click();
  await openCards(page);
  await button(page, 'Add a card').click();
  await page.getByRole('textbox', { name: 'Card name' }).fill('Snapshot');
  await page.getByLabel('Photo (optional)').setInputFiles({
    name: 'card.png',
    mimeType: 'image/png',
    buffer: await createPhoto(page),
  });
  await page.getByRole('slider', { name: 'Zoom' }).fill('180');
  await expect(page.getByRole('img', { name: 'Cropped card photo' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
  await button(page, 'Save').click();

  await expect(button(page, 'Snapshot Pokémon')).toBeVisible();
  await placeCard(page, /^Snapshot Pokémon/, 1);
  await expect.poll(async () => isGreen(await readCorner(page))).toBe(true);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.reload();
  await expect.poll(async () => isGreen(await readCorner(page))).toBe(true);
  await openCards(page);
  await button(page, 'Edit card: Snapshot').click();
  await expect(page.getByRole('slider', { name: 'Zoom' })).toHaveValue('180');
  await page.getByRole('slider', { name: 'Zoom' }).fill('100');
  await button(page, 'Save').click();
  await expect.poll(async () => isGreen(await readCorner(page))).toBe(false);

  await openCards(page);
  await button(page, 'Edit card: Snapshot').click();
  await button(page, 'Delete card').click();
  await button(page, 'Delete').click();
  await expect(page.getByRole('alert').filter({ hasText: 'in a binder' })).toBeVisible();
  await button(page, 'Cancel').click();

  await closeCards(page);
  await button(page, 'Pocket 1, Snapshot').click();
  await button(page, 'Remove card').click();
  await openCards(page);
  await button(page, 'Edit card: Snapshot').click();
  await button(page, 'Delete card').click();
  await button(page, 'Delete').click();
  await expect(button(page, 'Edit card: Snapshot')).toHaveCount(0);

  await closeCards(page);
  await button(page, 'Undo').click();
  await expect(button(page, 'Pocket 1, Snapshot')).toBeVisible();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(button(page, 'Pocket 1, Snapshot')).toBeVisible();
});
