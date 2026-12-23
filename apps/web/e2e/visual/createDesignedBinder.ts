import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { createPicture } from '../support/createPicture';

export const createDesignedBinder = async (page: Page): Promise<void> => {
  const button = (name: string | RegExp) => page.getByRole('button', { name });

  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Trade night');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await button('Create binder').click();
  await page.getByRole('radio', { name: 'Pokémon catalog' }).check();
  await page.getByRole('searchbox').fill('sparkit 4/102');
  await button(/Old set · 4\/102/).click();
  await button('Pocket 1, empty').click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: await createPicture(page),
  });
  await button('Save design').click();
  await expect(button('Remove design')).toBeVisible();
};
