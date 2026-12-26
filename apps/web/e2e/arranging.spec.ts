import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { placeCard } from './support/placeCard';
import { test } from './support/test';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const pageFace = (page: Page, name: string) => page.getByRole('group', { name });

const createBinder = async (page: Page) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Fast');
  await page.getByRole('radio', { name: /Standard 9/ }).check();
  await button(page, 'Create binder').click();
  await addCard(page, 'Mossfang');
};

const createSwipe = async (page: Page) => {
  const box = await page.getByRole('group').boundingBox();
  if (!box) throw new Error('Expected a page');
  const y = Math.round(box.y + box.height / 2);
  const toX = (fraction: number) => Math.round(box.x + box.width * fraction);
  const client = await page.context().newCDPSession(page);
  const send = (type: 'touchEnd' | 'touchMove' | 'touchStart', x?: number) =>
    client.send('Input.dispatchTouchEvent', {
      touchPoints: x === undefined ? [] : [{ x, y }],
      type,
    });
  return async (from: number, to: number) => {
    await send('touchStart', toX(from));
    for (const step of [0.25, 0.5, 0.75, 1])
      await send('touchMove', toX(from + (to - from) * step));
    await send('touchEnd');
  };
};

test('fills pockets one after another from one chosen pocket', async ({ page }) => {
  await createBinder(page);
  await button(page, 'Pocket 7, empty').click();
  for (const pocket of [7, 8, 9]) {
    await expect(page.getByText(`Pocket ${pocket}: choose a card`)).toBeVisible();
    await expect(button(page, `Pocket ${pocket}, empty`)).toBeInViewport({ ratio: 1 });
    await button(page, /^Mossfang/).click();
    await expect(button(page, `Pocket ${pocket}, Mossfang`)).toBeVisible();
  }
  await expect(page.getByText('Pocket 1: choose a card')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);

  await button(page, 'Undo').click();
  await expect(page.getByText('Pocket 9: choose a card')).toBeVisible();
});

test('replaces a placed card after a page turn', async ({ isMobile, page }) => {
  await createBinder(page);
  await addCard(page, 'Tidewhisk');
  await placeCard(page, /^Mossfang/, 2);
  await button(page, 'Pocket 2, Mossfang').click();
  await button(page, 'Next').click();
  await expect(button(page, 'Pocket 2, Mossfang')).toHaveCount(0);
  await button(page, 'Replace card').click();
  await expect(page.getByText('Pocket 2: choose a card')).toBeVisible();
  await button(page, /^Tidewhisk/).click();

  await expect(button(page, 'Pocket 2, Tidewhisk')).toBeVisible();
  if (isMobile) await expect(button(page, 'Pocket 2, Tidewhisk')).toBeFocused();
  await expect(page.getByText('Pocket 2: choose a card')).toBeHidden();
  await button(page, 'Undo').click();
  await expect(button(page, 'Pocket 2, Mossfang')).toBeVisible();
});

test('keeps the chosen pocket above the card sheet', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'A wide screen has no sheet');
  await createBinder(page);
  await button(page, 'Pocket 9, empty').click();
  const sheet = page.getByRole('dialog', { name: 'Pocket 9: choose a card' });
  await expect(async () => {
    const pocketBox = await button(page, 'Pocket 9, empty').boundingBox();
    const sheetBox = await sheet.boundingBox();
    if (!pocketBox || !sheetBox) throw new Error('Expected a pocket and a sheet');
    expect(pocketBox.y).toBeGreaterThanOrEqual(0);
    expect(pocketBox.y + pocketBox.height).toBeLessThanOrEqual(sheetBox.y);
  }).toPass({ timeout: 3000 });
});

test('turns single pages with a finger', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'Swipes need a touch screen');
  await createBinder(page);
  await expect(page.getByRole('group')).toHaveCount(1);
  const swipe = await createSwipe(page);
  await swipe(0.8, 0.2);
  await expect(pageFace(page, 'Leaf 1 · back')).toBeVisible();
  await expect(button(page, /^Page 2 of/)).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await swipe(0.8, 0.2);
  await expect(pageFace(page, 'Leaf 2 · front')).toBeVisible();
  await swipe(0.2, 0.8);
  await expect(pageFace(page, 'Leaf 1 · back')).toBeVisible();
});

test('jumps to a page from the page counter', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'A wide screen always shows the thumbnails');
  await createBinder(page);
  await button(page, /^Page 1 of/).click();
  await button(page, 'Go to spread 9: no cards').click();

  await expect(pageFace(page, 'Leaf 8 · back')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('keeps the page arrows in view beside the binder', async ({ isMobile, page }) => {
  test.skip(isMobile, 'A phone has a fixed bar');
  await page.setViewportSize({ width: 1280, height: 560 });
  await createBinder(page);
  await button(page, 'Next').click();
  await button(page, 'Pocket 9, empty').last().scrollIntoViewIfNeeded();

  await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Previous')).toBeInViewport({ ratio: 1 });
});
