import { expect } from '@playwright/test';

import { test } from './support/test';

test('protects pages and allows only its own scripts', async ({ page, request }) => {
  const response = await page.goto('/binders/new');
  const headers = response?.headers() ?? {};
  expect(headers).toMatchObject({
    'referrer-policy': 'same-origin',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
  });
  expect(headers).not.toHaveProperty('x-powered-by');
  const readNonce = (policy = '') => /'nonce-([^']+)'/.exec(policy)?.[1];
  const nonce = readNonce(headers['content-security-policy']);
  expect(nonce).toBeTruthy();
  const html = (await response?.text()) ?? '';
  const scripts = html.match(/<script\b[^>]*>/g) ?? [];
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter((script) => !script.includes(`nonce="${nonce}"`))).toEqual([]);

  const again = await request.get('/login');
  expect(readNonce(again.headers()['content-security-policy'])).not.toBe(nonce);
  expect((await request.get('/icon.svg')).headers()['content-type']).toContain('svg');
});

test('explains an unknown address', async ({ page }) => {
  const response = await page.goto('/nothing-here');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('sends a visitor to sign in from an address like the icon', async ({ request }) => {
  const response = await request.get('/favicon.icox', { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(response.headers().location).toContain('/login');
});
