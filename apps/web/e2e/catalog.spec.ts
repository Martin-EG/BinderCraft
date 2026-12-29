import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { openCards } from './support/cardSheet';
import { stopCatalog } from './support/mockCatalog';
import { placeCard } from './support/placeCard';
import { placeCatalogCard } from './support/placeCatalogCard';
import { test } from './support/test';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

const openCatalog = async (page: Page) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Catalog');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await button(page, 'Create binder').click();
  await openCards(page);
  await page.getByRole('radio', { name: 'Pokémon catalog' }).click();
};

const isImageLoaded = (page: Page, pocket: string) =>
  button(page, pocket)
    .locator('img')
    .evaluate((image: HTMLImageElement) => image.naturalWidth > 0);

test('places a catalog card that survives a catalog outage', async ({ page }) => {
  await openCatalog(page);
  await placeCatalogCard(page, 1);
  await placeCard(page, /Old set · 4\/102/, 2);
  await expect.poll(() => isImageLoaded(page, 'Pocket 2, Sparkit')).toBe(true);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);

  await stopCatalog(page);
  await page.reload();
  await expect(button(page, 'Pocket 1, Sparkit')).toContainText('Sparkit');
  await expect(button(page, 'Pocket 2, Sparkit')).toBeVisible();
  await openCards(page);
  await expect(button(page, /^Sparkit.*4\/102/)).toHaveCount(1);
});

test('finds a card by its number alone', async ({ page }) => {
  await openCatalog(page);
  await page.getByRole('searchbox').fill('4/102');

  await expect(page.getByText('1 printing', { exact: true })).toBeVisible();
  await expect(button(page, /^Sparkit.*4\/102/)).toBeVisible();
});

test('finds a card by its name and set', async ({ page }) => {
  await openCatalog(page);
  await page.getByRole('searchbox').fill('sparkit old');

  await expect(page.getByText('1 printing', { exact: true })).toBeVisible();
  await expect(button(page, /^Sparkit.*Old set/)).toBeVisible();
});

test('shows the live price of a catalog card', async ({ page }) => {
  await openCatalog(page);
  await placeCatalogCard(page, 1);

  await button(page, 'Pocket 1, Sparkit').click();
  await button(page, 'Card details').click();
  const details = page.getByRole('dialog', { name: 'Sparkit' });
  await expect(details.getByText('Price')).toBeVisible();
  await expect(details.getByText('$12.00 (TCGplayer)')).toBeVisible();
});

test('shows an English image on a Spanish card that was saved without one', async ({
  page,
}) => {
  const englishImages = 'https://api.tcgdex.net/v2/en/cards?id=*';
  await page.route(englishImages, (route) => route.abort());
  await openCatalog(page);
  const language = page.getByRole('combobox', { name: 'Card language' });
  const filters = button(page, 'Set and language');
  if (await filters.isVisible()) await filters.click();
  await language.selectOption('es');
  await page.getByRole('searchbox').fill('chispa');
  await expect(button(page, /^Chispa.*No image/)).toBeVisible();
  await placeCard(page, /Old set · 4\/102/, 1);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.unroute(englishImages);
  await page.reload();
  await expect.poll(() => isImageLoaded(page, 'Pocket 1, Chispa')).toBe(true);
  await button(page, 'Pocket 1, Chispa').click();
  await button(page, 'Card details').click();
  const details = page.getByRole('dialog', { name: 'Chispa' });
  await expect(details.getByText('In English')).toBeVisible();
});

test('explains a catalog outage and recovers', async ({ page }) => {
  await stopCatalog(page);
  await openCatalog(page);
  await expect(page.getByRole('alert').filter({ hasText: 'catalog' })).toBeVisible({
    timeout: 20_000,
  });

  await page.unroute('https://*.tcgdex.net/**');
  await button(page, 'Try again').click();
  await page.getByRole('searchbox').fill('sparkit');
  await expect(page.getByText('2 printings')).toBeVisible();
});
