import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { placeCard } from './support/placeCard';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const pageFace = (page: Page, name: string) => page.getByRole('group', { name });

const goToPage = async (page: Page, turn: 'Next' | 'Previous', name: string) => {
  await expect(async () => {
    if (!(await pageFace(page, name).isVisible())) await button(page, turn).click();
    await expect(pageFace(page, name)).toBeVisible({ timeout: 500 });
  }).toPass();
};

test('moves several cards to another page and swaps after a warning', async ({
  page,
}) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Together');
  await page.getByRole('radio', { name: /Standard 9/ }).check();
  await button(page, 'Create binder').click();
  for (const name of ['Mossfang', 'Tidewhisk', 'Emberpup']) await addCard(page, name);
  await placeCard(page, /^Mossfang/, 1);
  await placeCard(page, /^Tidewhisk/, 5);

  const front = pageFace(page, 'Leaf 1 · front');
  const back = pageFace(page, 'Leaf 1 · back');
  await button(page, 'Pocket 1, Mossfang').click();
  await button(page, 'Select more').click();
  await button(page, 'Pocket 5, Tidewhisk').click();
  await expect(page.getByText(/^2 cards selected on Leaf 1 · front/)).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await goToPage(page, 'Next', 'Leaf 1 · back');
  await back.getByRole('button', { name: 'Pocket 2, empty' }).click();
  await expect(back.getByRole('button', { name: 'Pocket 2, Mossfang' })).toBeVisible();
  await expect(back.getByRole('button', { name: 'Pocket 6, Tidewhisk' })).toBeVisible();

  await goToPage(page, 'Previous', 'Leaf 1 · front');
  await placeCard(page, /^Emberpup/, 6);
  await goToPage(page, 'Next', 'Leaf 1 · back');
  await back.getByRole('button', { name: 'Pocket 2, Mossfang' }).click();
  await button(page, 'Select more').click();
  await button(page, 'Select page').click();
  await goToPage(page, 'Previous', 'Leaf 1 · front');
  await front.getByRole('button', { name: 'Pocket 2, empty' }).click();
  await expect(page.getByText(/1 card already there will take a pocket/)).toBeVisible();
  await button(page, 'Swap').click();

  await expect(front.getByRole('button', { name: 'Pocket 2, Mossfang' })).toBeVisible();
  await expect(front.getByRole('button', { name: 'Pocket 6, Tidewhisk' })).toBeVisible();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await goToPage(page, 'Next', 'Leaf 1 · back');
  await expect(back.getByRole('button', { name: 'Pocket 6, Emberpup' })).toBeVisible();

  await goToPage(page, 'Previous', 'Leaf 1 · front');
  await expect(front.getByRole('button', { name: 'Pocket 2, Mossfang' })).toBeVisible();
});
