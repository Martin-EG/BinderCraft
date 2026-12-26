import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { placeCard } from './support/placeCard';
import { test } from './support/test';

test('features a card on the cover and keeps it after reload', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Favorites');
  await page.getByRole('radio', { name: 'Teal' }).check();
  await button('Create binder').click();
  await addCard(page, 'Mossfang');
  await placeCard(page, /^Mossfang/, 1);

  await button('Cover').click();
  await page.getByRole('radio', { name: /^Mossfang/ }).check();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await button('Save').click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'My binders' }).click();
  const cover = page.getByRole('link', { name: 'Open Favorites' });
  await expect(cover.getByText('Mossfang')).toBeVisible();

  await button('Customize cover: Favorites').click();
  await page.getByRole('radio', { name: 'Gold' }).check();
  await page.getByRole('radio', { name: 'Hide' }).check();
  await button('Save').click();
  await expect(cover.getByText('Favorites')).toHaveCount(0);

  await page.reload();
  await expect(cover.getByText('Mossfang')).toBeVisible();
  await expect(cover.getByText('Favorites')).toHaveCount(0);
});
