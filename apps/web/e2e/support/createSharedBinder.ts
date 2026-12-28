import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './addCard';
import { createPicture } from './createPicture';
import { openArt } from './pageOptions';
import { placeCard } from './placeCard';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

export const createSharedBinder = async (page: Page): Promise<void> => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Trade night');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await button(page, 'Create binder').click();
  await addCard(page, 'Mossfang');
  await placeCard(page, /^Mossfang/, 1);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await openArt(page);
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: await createPicture(page),
  });
  await button(page, 'Save design').click();
  await expect(button(page, 'Remove design')).toBeVisible();
  await page.getByRole('link', { name: 'Back to binder' }).click();
  await button(page, 'Share').click();
};
