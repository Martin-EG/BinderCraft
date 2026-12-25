import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { placeCard as placeCardByName } from './support/placeCard';
import { test } from './support/test';

const createBinder = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Create binder' }).click();
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Favorites');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await page.getByRole('button', { name: 'Create binder' }).click();
  await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();
  await addCard(page, 'Tidewhisk');
  await addCard(page, 'Mossfang');
};

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

const placeCard = async (page: Page, card: string, pocket: number) => {
  await placeCardByName(page, new RegExp(`^${card}`), pocket);
  await expect(button(page, `Pocket ${pocket}, ${card}`)).toBeVisible();
};

const expectAccessible = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, html: nodes[0]?.html }))).toEqual([]);
};

test('arranges a binder and restores it after reload', async ({ page }) => {
  await createBinder(page);
  await placeCard(page, 'Mossfang', 1);
  await placeCard(page, 'Tidewhisk', 2);

  await button(page, 'Pocket 1, Mossfang').click();
  await button(page, 'Pocket 2, Tidewhisk').click();
  await button(page, 'Swap').click();
  await expect(button(page, 'Pocket 1, Tidewhisk')).toBeVisible();

  await button(page, 'Pocket 1, Tidewhisk').click();
  await button(page, 'Remove card').click();
  await expect(button(page, 'Pocket 1, empty')).toBeVisible();

  await page.reload();
  await expect(button(page, 'Pocket 2, Mossfang')).toBeVisible();
  await expect(button(page, 'Pocket 1, empty')).toBeVisible();
});

test('turns pages without mixing front and back faces', async ({ page }) => {
  await createBinder(page);
  await placeCard(page, 'Mossfang', 1);
  await button(page, 'Next').click();

  await expect(page.getByRole('group', { name: 'Leaf 1 · back' })).toBeVisible();
  await expect(button(page, 'Pocket 1, Mossfang')).toHaveCount(0);

  await button(page, 'Previous').click();
  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
});

test('archives a binder and restores it with its cards', async ({ page }) => {
  await createBinder(page);
  await placeCard(page, 'Mossfang', 1);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'My binders' }).click();
  await button(page, 'Archive: Favorites').click();
  await expect(page.getByText('All your binders are archived.')).toBeVisible();

  await page.reload();
  await page.getByText('Archived binders (1)').click();
  await expect(page.getByText(/1 card$/)).toBeVisible();
  await expectAccessible(page);
  await button(page, 'Restore: Favorites').click();
  await expect(button(page, 'Archive: Favorites')).toBeVisible();
  await page.getByRole('link', { name: 'Open Favorites' }).click();
  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
});

test('detects edits from another tab', async ({ context, page }) => {
  await createBinder(page);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await placeCard(otherTab, 'Mossfang', 1);

  await placeCard(page, 'Tidewhisk', 2);
  await expect(page.getByText('Changed in another tab')).toBeVisible();
  await button(page, 'Load latest version').click();

  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
  await expect(button(page, 'Pocket 2, empty')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has accessible core screens in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/binders/new');
    await expectAccessible(page);
    await createBinder(page);
    await placeCard(page, 'Mossfang', 1);
    await expectAccessible(page);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Open Favorites' })).toBeVisible();
    await expectAccessible(page);
  });
}

test('drags a card into a pocket', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Touch devices use select-then-place');
  await createBinder(page);
  await button(page, /^Mossfang/).dragTo(button(page, 'Pocket 3, empty'));

  await expect(button(page, 'Pocket 3, Mossfang')).toBeVisible();
});

test('drags a card after scrolling', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Touch devices use select-then-place');
  await page.setViewportSize({ width: 1280, height: 560 });
  await createBinder(page);
  const pocket = button(page, 'Pocket 3, empty');
  await pocket.scrollIntoViewIfNeeded();
  await button(page, /^Mossfang/).hover();
  await page.mouse.down();
  await pocket.hover();
  await pocket.hover();
  await page.mouse.up();

  await expect(button(page, 'Pocket 3, Mossfang')).toBeVisible();
});

test('keeps an edit made right before leaving', async ({ page }) => {
  await createBinder(page);
  await placeCard(page, 'Mossfang', 1);
  await placeCard(page, 'Tidewhisk', 2);
  await page.getByRole('link', { name: 'My binders' }).click();
  await page.getByRole('link', { name: 'Open Favorites' }).click();

  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
  await expect(button(page, 'Pocket 2, Tidewhisk')).toBeVisible();
});
