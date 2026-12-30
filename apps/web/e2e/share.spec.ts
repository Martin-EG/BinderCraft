import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { supabaseUrl } from './support/config';
import { createSharedBinder } from './support/createSharedBinder';
import { openAsVisitor } from './support/openAsVisitor';
import { chooseView } from './support/pageOptions';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const readLink = (page: Page) =>
  page.getByRole('textbox', { name: 'Link', exact: true }).inputValue();

test('shares a binder, then turns the link off and replaces it', async ({
  browser,
  page,
}) => {
  await createSharedBinder(page);
  await expect(page.getByText(/1 artwork, including/)).toBeVisible();
  await button(page, 'Create link').click();
  await expect(page.getByRole('textbox', { name: 'Link', exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const url = await readLink(page);

  const visitor = await openAsVisitor(browser, url);
  const requested: string[] = [];
  visitor.on('request', (request) => requested.push(request.url()));
  await visitor.reload();
  await expect(visitor.getByRole('heading', { name: 'Trade night' })).toBeVisible();
  await expect(button(visitor, 'Pocket 1, Mossfang')).toBeVisible();
  const artwork = visitor.getByRole('img', { name: /artwork$/ }).first();
  await expect(artwork).toBeVisible();
  await expect
    .poll(() =>
      artwork.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(visitor.getByRole('button', { name: /leaf|save|share/i })).toHaveCount(0);
  expect((await new AxeBuilder({ page: visitor }).analyze()).violations).toEqual([]);
  const previews = requested.filter((address) => address.includes('/shared-preview/'));
  expect(previews).not.toEqual([]);
  expect(requested.filter((address) => address.includes('/storage/'))).toEqual([]);
  const openPreview = async () => (await visitor.request.get(previews[0] ?? '')).status();
  expect(await openPreview()).toBe(200);
  expect((await page.request.get(previews[0] ?? '')).status()).toBe(404);
  expect(requested.filter((address) => address.includes('/original'))).toEqual([]);
  const token = new URL(url).hash.slice(1);
  expect(requested.filter((address) => address.split('#')[0]?.includes(token))).toEqual(
    [],
  );

  await button(visitor, 'Pocket 1, Mossfang').press('Enter');
  const details = visitor.getByRole('dialog', { name: 'Mossfang' });
  await expect(details.getByText('Leaf 1 · front, pocket 1')).toBeVisible();
  expect((await new AxeBuilder({ page: visitor }).analyze()).violations).toEqual([]);
  await visitor.keyboard.press('Escape');
  await expect(details).toBeHidden();
  await expect(button(visitor, 'Pocket 1, Mossfang')).toBeFocused();

  await chooseView(visitor, '3D');
  await expect(
    visitor.getByRole('img', { name: /3D view of Trade night/ }),
  ).toBeVisible();
  await expect(async () => {
    const box = await visitor.getByRole('img', { name: /3D view/ }).boundingBox();
    if (!box) throw new Error('Expected a scene');
    await visitor.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.45);
    await expect(details).toBeVisible({ timeout: 500 });
  }).toPass();
  await button(visitor, 'Close').click();
  await expect(details).toBeHidden();

  await button(page, 'Turn off link').click();
  await expect(page.getByText(/Nobody can open it/)).toBeVisible();
  expect(await openPreview()).toBe(404);
  await visitor.reload();
  await expect(
    visitor.getByRole('heading', { name: 'This link does not work' }),
  ).toBeVisible();

  await button(page, 'Replace link').click();
  await expect(page.getByRole('textbox', { name: 'Link', exact: true })).toBeVisible();
  const newUrl = await readLink(page);
  expect(newUrl).not.toBe(url);
  await visitor.goto(newUrl);
  await expect(visitor.getByRole('heading', { name: 'Trade night' })).toBeVisible();
  expect(await openPreview()).toBe(200);
  await visitor.goto(url);
  await expect(
    visitor.getByRole('heading', { name: 'This link does not work' }),
  ).toBeVisible();
  await visitor.context().close();
});

test('keeps files private without a working link', async ({ request }) => {
  const response = await request.post(`${supabaseUrl}/storage/v1/object/sign/artwork`, {
    data: { expiresIn: 60, paths: ['owner/asset/preview'] },
    headers: { 'x-share-token': 'wrong' },
  });
  expect(await response.json()).toMatchObject([{ signedURL: null }]);

  const missing = await request.post('/api/shared-binder', { data: { token: 'wrong' } });
  expect(missing.status()).toBe(404);
});
