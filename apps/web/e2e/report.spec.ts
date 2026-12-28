import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { supabaseUrl } from './support/config';
import { createSharedBinder } from './support/createSharedBinder';
import { openAsVisitor } from './support/openAsVisitor';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test('reports a shared binder and blocks its link', async ({
  browser,
  page,
  request,
}) => {
  await createSharedBinder(page);
  await button(page, 'Create link').click();
  const link = page.getByRole('textbox', { name: 'Link', exact: true });
  const url = new URL(await link.inputValue());

  const visitor = await openAsVisitor(browser, url.href);
  await button(visitor, 'Report binder').click();
  await button(visitor, 'Send report').click();
  await expect(visitor.getByText('Choose a reason.')).toBeVisible();
  await visitor.getByRole('radio', { name: /uses my work/ }).check();
  await visitor.getByRole('textbox', { name: /how to reach you/ }).fill('My painting');
  expect((await new AxeBuilder({ page: visitor }).analyze()).violations).toEqual([]);
  await button(visitor, 'Send report').click();
  await expect(visitor.getByText(/^Thank you/)).toBeVisible();
  await button(visitor, 'Close').click();
  await expect(button(visitor, 'Report binder')).toBeFocused();

  const decision = await request.post(`${supabaseUrl}/test/blocked-links`, {
    data: { link: url.pathname + url.hash },
  });
  expect(decision.status()).toBe(200);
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
});
