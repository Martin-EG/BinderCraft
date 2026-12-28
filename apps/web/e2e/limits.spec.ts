import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createPicture } from './support/createPicture';
import { openArt } from './support/pageOptions';
import { createAccount, signIn } from './support/test';

test('explains a full account and shows its usage', async ({ page }) => {
  await page.goto('/binders/new');
  await signIn(page, await createAccount({ storageBytes: 0 }));
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Full');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await openArt(page);
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: await createPicture(page),
  });
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByText(/^Your image space is full/)).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();
  await page.goto('/account');
  await expect(page.getByText('0 of 0 MB')).toBeVisible();
  await expect(page.getByText('1 of 50', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
