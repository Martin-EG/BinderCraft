import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createAccount, password, signIn } from './support/test';

test('returns to the requested page after signing in', async ({ page }) => {
  await page.goto('/binders/new');
  await expect(page).toHaveURL(/\/login\?next=%2Fbinders%2Fnew/);
  await signIn(page, await createAccount());

  await expect(page).toHaveURL(/\/binders\/new$/);
  await expect(page.getByRole('heading', { name: 'Create a binder' })).toBeVisible();
});

test('sends the session only over HTTPS', async ({ context, page }) => {
  const readSession = async () =>
    (await context.cookies()).filter(({ name }) => name.startsWith('sb-'));
  const isProtected = { sameSite: 'Lax', secure: true };
  const email = await createAccount();

  await page.goto('/login');
  await signIn(page, email);
  const fromBrowser = await readSession();
  expect(fromBrowser).not.toEqual([]);
  fromBrowser.forEach((cookie) => expect(cookie).toMatchObject(isProtected));

  await page.goto('/forgot-password');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await context.clearCookies({ name: /auth-token(\.\d+)?$/ });
  await page.goto(`/auth/callback?code=${encodeURIComponent(email)}`);
  await expect(page.getByRole('heading', { name: 'My binders' })).toBeVisible();
  const fromServer = await readSession();
  expect(fromServer).not.toEqual([]);
  fromServer.forEach((cookie) => expect(cookie).toMatchObject(isProtected));
});

test('rejects wrong credentials', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(await createAccount());
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('The email or password is not correct.')).toBeVisible();
});

test('confirms a new account by email link', async ({ browser, page }) => {
  const inviterPage = await browser.newPage();
  await inviterPage.goto('/invitations');
  await signIn(inviterPage, await createAccount({ isInviter: true }));
  await inviterPage.getByRole('button', { name: 'Create code' }).click();
  const code = await inviterPage.getByRole('listitem').locator('strong').innerText();
  await inviterPage.close();
  const email = `${crypto.randomUUID()}@example.com`;
  await page.goto('/signup');
  await page.getByLabel('Invitation code').fill(code);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('New password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();

  await page.goto(`/auth/callback?code=${encodeURIComponent(email)}`);
  await expect(page.getByRole('heading', { name: 'My binders' })).toBeVisible();
});

test('resets a forgotten password', async ({ page }) => {
  const email = await createAccount();
  await page.goto('/forgot-password');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();

  const code = encodeURIComponent(email);
  await page.goto(`/auth/callback?code=${code}&next=/reset-password`);
  await page.getByLabel('New password').fill('another-password');
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page.getByRole('heading', { name: 'My binders' })).toBeVisible();
});

test('keeps binders private between accounts', async ({ page }) => {
  await page.goto('/binders/new');
  await signIn(page, await createAccount());
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Private');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await expect(page.getByRole('heading', { name: 'Private' })).toBeVisible();
  const binderUrl = page.url();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL(/\/login/);
  await page.goto(binderUrl);
  await signIn(page, await createAccount());

  await expect(page.getByRole('heading', { name: 'Binder not found' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('Start with an empty binder')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has accessible account screens in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['/login?error=link', '/signup', '/forgot-password']) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, html: nodes[0]?.html }))).toEqual(
        [],
      );
    }
  });
}
