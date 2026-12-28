import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { createSharedBinder } from './support/createSharedBinder';
import { openAsVisitor } from './support/openAsVisitor';
import { password, test } from './support/test';

const confirmWith = async (page: Page, value: string) => {
  await page.getByLabel('Password').fill(value);
  await page.getByRole('button', { name: 'Delete my account' }).click();
};

test('deletes an account with its files and shared links', async ({ browser, page }) => {
  await createSharedBinder(page);
  await page.getByRole('button', { name: 'Create link' }).click();
  const link = page.getByRole('textbox', { name: 'Link', exact: true });
  await expect(link).toBeVisible();
  const sharedUrl = await link.inputValue();
  const fileUrl = await page
    .locator('img[src*="/object/sign/"], image[href*="/object/sign/"]')
    .first()
    .evaluate((image) => image.getAttribute('src') ?? image.getAttribute('href') ?? '');
  expect((await page.request.get(fileUrl)).status()).toBe(200);

  await page.goto('/');
  await page.getByRole('link', { name: 'Account' }).click();
  const email = (await page.getByText(/^Signed in as/).innerText()).split(' ').at(-1);
  await page.getByRole('button', { name: 'Delete account' }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await confirmWith(page, 'wrong-password');
  await expect(page.getByText('The password is not correct.')).toBeVisible();
  expect((await page.request.get(fileUrl)).status()).toBe(200);

  await confirmWith(page, password);
  await expect(page.getByText('Your account was deleted.')).toBeVisible();
  expect((await page.request.get(fileUrl)).status()).toBe(404);

  await page.waitForLoadState();
  await page.getByLabel('Email').fill(email ?? '');
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not correct.')).toBeVisible();

  const visitor = await openAsVisitor(browser, sharedUrl);
  await expect(
    visitor.getByRole('heading', { name: 'This link does not work' }),
  ).toBeVisible();
  await visitor.context().close();
});

test('keeps the account when files cannot be removed', async ({ page }) => {
  await createSharedBinder(page);
  await page.route('**/storage/v1/object/artwork', (route) => route.abort());
  await page.goto('/account');
  await page.getByRole('button', { name: 'Delete account' }).click();
  await confirmWith(page, password);
  await expect(page.getByText('Your account was not deleted.')).toBeVisible();

  await page.unroute('**/storage/v1/object/artwork');
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Open Trade night' })).toBeVisible();
});
