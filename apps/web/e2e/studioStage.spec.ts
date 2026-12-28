import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { unzipSync } from 'fflate';
import { readFile } from 'node:fs/promises';

import { openArt } from './support/pageOptions';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { exact: true, name });
const pocket = (page: Page, number: number) => button(page, `Pocket ${number}, included`);

const openStudio = async (page: Page) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Stage');
  await button(page, 'Create binder').click();
  await openArt(page);
  await button(page, 'Add background color').click();
  await page.getByLabel('Color', { exact: true }).fill('#00ff00');
  await expect(page.getByText('2 inserts')).toBeVisible();
};

const readBox = async (page: Page, number: number) => {
  const box = await pocket(page, number).boundingBox();
  if (!box) throw new Error('Expected a pocket');
  return box;
};

test('zooms, moves and fits the page', async ({ page }) => {
  await openStudio(page);
  const whole = await readBox(page, 1);
  await button(page, 'Zoom in').click();
  await expect(page.getByText('150%', { exact: true })).toBeVisible();
  const enlarged = await readBox(page, 1);
  expect(enlarged.width / whole.width).toBeCloseTo(1.5, 1);

  await button(page, 'Move right').click();
  expect((await readBox(page, 1)).x).toBeLessThan(enlarged.x);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);

  await button(page, 'Fit artwork').click();
  const bar = await page.getByRole('group', { name: 'Page view' }).boundingBox();
  const [first, second] = [await readBox(page, 1), await readBox(page, 2)];
  expect(first.width).toBeGreaterThan(whole.width);
  expect(first.x).toBeGreaterThanOrEqual(bar?.x ?? 0);
  expect(second.x + second.width).toBeLessThanOrEqual((bar?.x ?? 0) + (bar?.width ?? 0));

  await button(page, 'Whole page').click();
  expect((await readBox(page, 1)).width).toBeCloseTo(whole.width, 0);
});

test('drags a layer on the enlarged page', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Uses a mouse');
  await openStudio(page);
  await button(page, 'Add text').click();
  const position = page.getByRole('slider', { name: 'Horizontal position' });
  await position.fill('25');
  await button(page, 'Fit artwork').click();
  const { height, width, x, y } = await readBox(page, 1);
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 60, y + height / 2, { steps: 5 });
  await page.mouse.up();

  const moved = Number(await position.inputValue()) - 25;
  expect(moved).toBeGreaterThan(0);
  expect(moved).toBeCloseTo((60 / (width * 2)) * 100, -1);
});

test('shows and prints a layer only in its chosen pockets', async ({ page }) => {
  await openStudio(page);
  await page.getByRole('checkbox', { name: 'Pocket 2' }).click();
  await expect(page.getByRole('checkbox', { name: 'Pocket 1' })).toBeDisabled();
  await button(page, 'Save design').click();
  await expect(button(page, 'Remove design')).toBeVisible();

  await page.reload();
  await button(page, 'Background color').click();
  await expect(page.getByRole('checkbox', { name: 'Pocket 1' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Pocket 2' })).not.toBeChecked();

  const pending = page.waitForEvent('download');
  await button(page, 'Download PNGs and PDF').click();
  const files = unzipSync(await readFile(await (await pending).path()));
  const colors = await page.evaluate(
    async (images) =>
      Promise.all(
        images.map(async (image) => {
          const bitmap = await createImageBitmap(new Blob([new Uint8Array(image)]));
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext(
            '2d',
          );
          context?.drawImage(bitmap, 0, 0);
          return [
            [0, 0],
            [bitmap.width - 1, bitmap.height - 1],
          ].map(([x = 0, y = 0]) => [
            ...(context?.getImageData(x, y, 1, 1).data.slice(0, 3) ?? []),
          ]);
        }),
      ),
    ['column-1', 'column-2'].map((column) => [
      ...(files[`inserts/leaf-01-front-row-1-${column}.png`] ?? []),
    ]),
  );
  const [green, white] = [
    [0, 255, 0],
    [255, 255, 255],
  ];
  expect(colors).toEqual([
    [green, green],
    [white, white],
  ]);
});
