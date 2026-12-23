import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const placeCatalogCard = async (page: Page): Promise<void> => {
  await page.getByRole('radio', { name: 'Pokémon catalog' }).check();
  await page.getByRole('searchbox').fill('sparkit 4/102');
  await page.getByRole('button', { name: /Old set · 4\/102/ }).click();
  await page.getByRole('button', { name: 'Pocket 1, empty' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
};
