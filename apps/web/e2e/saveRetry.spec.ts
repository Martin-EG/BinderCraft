import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { placeCard } from './support/placeCard';
import { test } from './support/test';

const createBinder = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Create binder' }).click();
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Favorites');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await page.getByRole('button', { name: 'Create binder' }).click();
  await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();
  await addCard(page, 'Mossfang');
};

const status = (page: Page, text: string) => page.getByText(text, { exact: true });
const pocket = (page: Page, number: number) =>
  page.getByRole('button', { name: `Pocket ${number}, Mossfang` });

test('saves on its own when the connection returns', async ({ context, page }) => {
  await createBinder(page);
  await context.setOffline(true);
  await placeCard(page, /^Mossfang/, 1);
  await expect(status(page, 'Not saved')).toBeVisible();

  await context.setOffline(false);

  await expect(status(page, 'Saved')).toBeVisible();
  await page.reload();
  await expect(pocket(page, 1)).toBeVisible();
});

test('keeps saving after the answer of a save is lost', async ({ page }) => {
  await createBinder(page);
  await page.route(
    '**/rpc/save_binder',
    async (route) => {
      await route.fetch();
      await route.abort();
    },
    { times: 1 },
  );
  await placeCard(page, /^Mossfang/, 1);
  await expect(status(page, 'Not saved')).toBeVisible();

  await placeCard(page, /^Mossfang/, 2);

  await expect(status(page, 'Saved')).toBeVisible();
  await page.reload();
  await expect(pocket(page, 1)).toBeVisible();
  await expect(pocket(page, 2)).toBeVisible();
});
