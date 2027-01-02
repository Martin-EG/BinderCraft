import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

import { createSharedBinder } from './support/createSharedBinder';
import { openPageOptions } from './support/pageOptions';
import { test } from './support/test';

test('copies one face and persists its cards and artwork through undo and redo', async ({
  page,
}) => {
  await createSharedBinder(page);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('button', { name: /artwork$/ }).first()).toBeVisible();
  await openPageOptions(page);
  await page.getByRole('button', { name: 'Copy face: Leaf 1 · front' }).click();
  const dialog = page.getByRole('dialog', { name: 'Copy face' });
  await expect(dialog.getByLabel('Destination face')).toHaveValue(
    (await dialog.getByRole('option', { name: 'Leaf 1 · back' }).getAttribute('value')) ??
      '',
  );
  await expect(dialog.getByLabel('Content to copy')).toHaveValue('both');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await dialog.getByRole('button', { name: 'Copy face', exact: true }).click();
  await expect(page.getByText('Copying artwork…')).toHaveCount(0);

  const back = page.getByRole('group', { name: 'Leaf 1 · back' });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const card = back.getByRole('button', { name: 'Pocket 1, Mossfang' });
  const artwork = back.getByRole('button', { name: /artwork$/ }).first();
  const showBack = async () => {
    await expect(async () => {
      if (!(await back.isVisible())) await next.click();
      await expect(back).toBeVisible({ timeout: 500 });
    }).toPass();
  };

  await showBack();
  await expect(card).toBeVisible();
  await expect(artwork).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(card).toHaveCount(0);
  await expect(artwork).toHaveCount(0);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(card).toBeVisible();
  await expect(artwork).toBeVisible();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.reload();
  await showBack();
  await expect(card).toBeVisible();
  await expect(artwork).toBeVisible();
});
