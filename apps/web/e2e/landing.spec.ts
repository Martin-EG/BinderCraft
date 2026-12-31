import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { supabaseUrl } from './support/config';
import { isPhone } from './support/isPhone';
import { createAccount, signIn } from './support/test';

const createEmail = () => `${crypto.randomUUID()}@example.com`;
const readEntries = async (request: APIRequestContext, email: string) =>
  (await request.get(`${supabaseUrl}/test/waitlist?email=${email}`)).json();
const join = async (page: Page, email: string) => {
  await page.goto('/');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Join the waitlist' }).click();
  await expect(page.getByRole('status')).toContainText(email);
};

test('joins the waitlist twice with the same answer and leaves it', async ({
  page,
  request,
}) => {
  const email = createEmail();
  await join(page, email);
  const answer = await page.getByRole('status').innerText();
  await join(page, email);
  expect(await page.getByRole('status').innerText()).toBe(answer);
  expect(await readEntries(request, email)).toEqual([{ locale: 'en' }]);

  await page
    .getByRole('link', { name: /^Privacy/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('button', { name: 'Remove my email' }).click();
  await expect(page.getByRole('status')).toContainText('it is now deleted');
  expect(await readEntries(request, email)).toEqual([]);
});

test('refuses the plain text that another site could send', async ({ request }) => {
  const email = createEmail();
  const answer = await request.post('/api/waitlist', {
    data: JSON.stringify({ email, locale: 'en', trap: '' }),
    headers: { 'Content-Type': 'text/plain', Origin: 'https://other.example' },
  });

  expect(answer.status()).toBe(415);
  expect(await readEntries(request, email)).toEqual([]);
});

test('shows visitors the landing page and keeps the library for accounts', async ({
  page,
}) => {
  await page.goto('/beta?ref=video');
  await expect(page).toHaveURL(/:\d+\/\?ref=video$/);
  await expect(page.getByRole('button', { name: 'Sign out' })).toHaveCount(0);

  await page.getByRole('link', { name: 'I already have an account' }).click();
  await page.waitForURL('/login');
  await signIn(page, await createAccount());
  await expect(page.getByRole('heading', { name: 'My binders' })).toBeVisible();
  await page.goto('/');
  await expect(page).toHaveURL(/\/binders$/);
  await page.getByRole('link', { name: 'Create binder' }).click();
  await expect(page).toHaveURL(/\/binders\/new$/);
  await page.getByRole('link', { name: 'BinderCraft', exact: true }).click();
  await expect(page).toHaveURL(/\/binders$/);
  await expect(page.getByRole('heading', { name: 'My binders' })).toBeVisible();
});

test('shows the email field without scrolling on a phone', async ({ page }) => {
  test.skip(!isPhone(page), 'Only phones have a short screen.');
  await page.setViewportSize({ height: 660, width: 375 });
  await page.goto('/');

  await expect(page.getByLabel('Email')).toBeInViewport({ ratio: 1 });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBe(375);
});

test('gives the form to delete an email the full width of the page', async ({ page }) => {
  await page.goto('/privacy');
  const readWidth = async (selector: string) =>
    (await page.locator(selector).boundingBox())?.width;

  const textWidth = await readWidth('article > section:first-of-type');
  expect(textWidth).toBeGreaterThan(0);
  expect(await readWidth('article > section:has(form)')).toBe(textWidth);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`is accessible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['/', '/privacy']) {
      await page.goto(path);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test.describe('in Spanish', () => {
  test.use({ locale: 'es-MX' });

  test('joins with the language of the page', async ({ page, request }) => {
    const email = createEmail();
    await page.goto('/');
    await page.getByLabel('Correo electrónico').fill(email);
    await page.getByRole('button', { name: 'Unirme a la lista' }).click();

    await expect(page.getByRole('status')).toContainText(email);
    expect(await readEntries(request, email)).toEqual([{ locale: 'es' }]);
  });
});
