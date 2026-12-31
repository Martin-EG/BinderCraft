import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createSharedBinder } from './support/createSharedBinder';
import { openAsVisitor } from './support/openAsVisitor';
import { test as signedInTest } from './support/test';

test('shows the legal pages to visitors in both languages', async ({ page }) => {
  await page.goto('/signup');
  await page.getByRole('link', { name: 'Privacy' }).click();

  await expect(page.getByRole('heading', { name: 'Privacy notice' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'support@example.com' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('link', { name: 'Terms' }).click();
  await expect(page.getByRole('heading', { name: 'Terms of use' })).toBeVisible();
  await page.getByRole('link', { name: 'Help' }).click();
  await expect(page.getByRole('heading', { name: 'Help and support' })).toBeVisible();
  await page.getByRole('button', { name: 'ES: ver en español' }).click();
  await expect(page.getByRole('heading', { name: 'Ayuda y soporte' })).toBeVisible();
});

signedInTest(
  'links the privacy notice from a shared binder',
  async ({ browser, page }) => {
    await createSharedBinder(page);
    await page.getByRole('button', { name: 'Create link' }).click();
    const link = page.getByRole('textbox', { name: 'Link', exact: true });
    const visitor = await openAsVisitor(browser, await link.inputValue());

    await expect(visitor.getByRole('heading', { name: 'Trade night' })).toBeVisible();
    await visitor.getByRole('link', { name: 'Privacy' }).click();

    await expect(visitor.getByRole('heading', { name: 'Privacy notice' })).toBeVisible();
    await visitor.context().close();
  },
);
