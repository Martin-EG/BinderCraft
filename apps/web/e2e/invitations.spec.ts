import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createAccount, password, signIn } from './support/test';

test('invites a new person with a code', async ({ browser, page }) => {
  await page.goto('/login');
  await signIn(page, await createAccount({ isInviter: true }));
  await page.getByRole('link', { name: 'Invite people' }).click();
  await page.getByRole('button', { name: 'Create code' }).click();
  await expect(page.getByText('0 of 10 uses')).toBeVisible();
  const code = await page.getByRole('listitem').locator('strong').innerText();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const context = await browser.newContext();
  const guest = await context.newPage();
  await guest.goto('/signup');
  await guest.getByLabel('Invitation code').fill('0000-0000-0000');
  await guest.getByLabel('Email').fill(`${crypto.randomUUID()}@example.com`);
  await guest.getByLabel('New password').fill(password);
  const submit = guest.getByRole('button', { name: 'Create account' });
  await submit.click();
  await expect(guest.getByText('This invitation code does not work.')).toBeVisible();

  await guest.getByLabel('Invitation code').fill(code.toLowerCase());
  await submit.click();
  await expect(guest.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await context.close();

  await page.reload();
  await expect(page.getByText('1 of 10 uses')).toBeVisible();
  await page.getByRole('button', { name: /^Delete code/ }).click();
  await expect(page.getByText('No codes yet.')).toBeVisible();
});

test('hides invitations from other accounts', async ({ page }) => {
  await page.goto('/invitations');
  await signIn(page, await createAccount());

  await expect(page.getByText('Your account cannot invite people.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Invite people' })).toHaveCount(0);
});
