import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { createSharedBinder } from './support/createSharedBinder';
import { openPageOptions } from './support/pageOptions';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test('duplicates a leaf with its cards and artwork', async ({ page }) => {
  await createSharedBinder(page);
  await button(page, 'Close').click();
  await openPageOptions(page);
  await button(page, 'Duplicate: leaf 1').click();

  const copy = page.getByRole('group', { name: 'Leaf 2 · front' });
  const original = page.getByRole('group', { name: 'Leaf 1 · front' });
  const card = { name: 'Pocket 1, Mossfang' };
  const artwork = { name: /artwork$/ };
  await expect(copy.getByRole('button', card)).toBeVisible();
  await expect(copy.getByRole('button', artwork).first()).toBeVisible();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await openPageOptions(page);
  await page.getByRole('link', { name: 'Design art' }).last().click();
  await button(page, 'Remove design').click();
  await button(page, 'Delete').click();
  await expect(original.getByRole('button', artwork).first()).toBeVisible();

  await page.reload();
  await expect(original.getByRole('button', artwork).first()).toBeVisible();
  await expect(async () => {
    await button(page, 'Next').click();
    await expect(copy.getByRole('button', card)).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(copy.getByRole('button', artwork)).toHaveCount(0);
});
