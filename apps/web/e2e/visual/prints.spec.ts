import { expect } from '@playwright/test';
import { unzipSync } from 'fflate';
import { readFile } from 'node:fs/promises';

import { openArt } from '../support/pageOptions';
import { placeCatalogCard } from '../support/placeCatalogCard';
import { test } from '../support/test';
import { createBinder } from './createBinder';
import { createCornerBoard } from './createCornerBoard';
import { includeEmptyPockets } from './includeEmptyPockets';

test.skip(({ isMobile }) => isMobile, 'Prints are the same on every screen');

test('prints masks, transforms and text around a reserved card', async ({ page }) => {
  await createBinder(page, 'Compact 4');
  await placeCatalogCard(page, 1);
  await openArt(page);
  await includeEmptyPockets(page);
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: await createCornerBoard(page, { columns: 2, rows: 2 }),
  });
  await page.getByRole('combobox', { name: 'Shape' }).selectOption('star');
  await page.getByRole('slider', { name: 'Size' }).fill('90');
  await page.getByRole('slider', { name: 'Rotation' }).fill('20');
  await page.getByRole('button', { name: 'Add text' }).click();
  await page.getByRole('textbox', { name: 'Text' }).fill('Left\nalign');
  await page.getByRole('combobox', { name: 'Alignment' }).selectOption('left');
  await page.getByRole('slider', { name: 'Vertical position' }).fill('75');

  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNGs and PDF' }).click();
  const files = unzipSync(await readFile(await (await pending).path()));
  const inserts = Object.keys(files).filter((name) => name.startsWith('inserts/'));

  expect(inserts.toSorted()).toEqual([
    'inserts/leaf-01-front-row-1-column-2.png',
    'inserts/leaf-01-front-row-2-column-1.png',
    'inserts/leaf-01-front-row-2-column-2.png',
  ]);
  for (const name of inserts) {
    expect(Buffer.from(files[name] ?? [])).toMatchSnapshot(
      name.replace('inserts/leaf-01-front', 'insert').replaceAll(/row-|column-/g, ''),
    );
  }
});
