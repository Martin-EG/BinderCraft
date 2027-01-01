import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { createSharedBinder } from './support/createSharedBinder';
import { openAsVisitor } from './support/openAsVisitor';
import { createAccount, signIn, test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test('reports a shared binder and lets an administrator block it', async ({
  browser,
  page,
}) => {
  // Other projects report binders in the same database at the same time.
  const details = `My painting ${crypto.randomUUID()}`;
  await createSharedBinder(page);
  await button(page, 'Create link').click();
  const link = page.getByRole('textbox', { name: 'Link', exact: true });
  const url = new URL(await link.inputValue());

  const visitor = await openAsVisitor(browser, url.href);
  await button(visitor, 'Report binder').click();
  await button(visitor, 'Send report').click();
  await expect(visitor.getByText('Choose a reason.')).toBeVisible();
  await visitor.getByRole('radio', { name: /uses my work/ }).check();
  await visitor.getByRole('textbox', { name: /how to reach you/ }).fill(details);
  expect((await new AxeBuilder({ page: visitor }).analyze()).violations).toEqual([]);
  await button(visitor, 'Send report').click();
  await expect(visitor.getByText(/^Thank you/)).toBeVisible();
  await button(visitor, 'Close').click();
  await expect(button(visitor, 'Report binder')).toBeFocused();

  const context = await browser.newContext();
  const admin = await context.newPage();
  await admin.goto('/admin/reports');
  await signIn(admin, await createAccount({ isAdmin: true }));
  const reported = admin.getByRole('listitem').filter({
    has: admin.locator(`a[href="${url.pathname + url.hash}"]`),
  });
  await expect(reported.getByText(details)).toBeVisible();
  expect((await new AxeBuilder({ page: admin }).analyze()).violations).toEqual([]);
  const owner = await reported.getByText(/^Owner: /).innerText();
  await reported.getByRole('button', { name: /^Block link of/ }).click();
  await expect(reported).toHaveCount(0);
  await expect(admin.getByText(/^Blocked: /).first()).toBeVisible();
  await visitor.reload();
  await expect(
    visitor.getByRole('heading', { name: 'This link does not work' }),
  ).toBeVisible();
  await visitor.context().close();

  await page.reload();
  await button(page, 'Share').click();
  await expect(page.getByText(/^This link was blocked after a report/)).toBeVisible();
  await expect(button(page, 'Create link')).toBeHidden();
  await expect(button(page, 'Replace link')).toBeHidden();

  const blocked = admin
    .getByRole('region', { name: 'Blocked links' })
    .getByRole('listitem')
    .filter({ hasText: owner });
  await blocked.getByRole('button', { name: /^Unblock/ }).click();
  await expect(blocked).toHaveCount(0);
  await expect(admin.getByText(/^Unblocked: /).first()).toBeVisible();
  await admin.goto('/binders');
  await admin.getByRole('link', { name: 'Reports' }).click();
  await expect(admin.getByRole('heading', { name: 'Review reports' })).toBeVisible();
  await context.close();
});

test('keeps the reports from other accounts', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Create binder' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reports' })).toHaveCount(0);

  await page.goto('/admin/reports');
  await expect(page.getByText('Your account cannot review reports.')).toBeVisible();
});
