import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { closeCards, openCards } from './cardSheet';
import { placeCard } from './placeCard';

export const searchCatalog = async (page: Page, query: string): Promise<void> => {
  await openCards(page);
  await page.getByRole('radio', { name: 'Pokémon catalog' }).click();
  await page.getByRole('searchbox').fill(query);
};

export const placeCatalogCard = async (page: Page, pocket: number): Promise<void> => {
  await searchCatalog(page, 'sparkit 4/102');
  await page.getByRole('button', { name: /Old set · 4\/102/ }).waitFor();
  await closeCards(page);
  await placeCard(page, /Old set · 4\/102/, pocket);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
};
