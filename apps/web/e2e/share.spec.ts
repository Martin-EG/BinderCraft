import AxeBuilder from '@axe-core/playwright';
import type { Browser, Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { supabaseUrl } from './support/config';
import { mockCatalog } from './support/mockCatalog';
import { test } from './support/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const createPicture = async (page: Page): Promise<Buffer> => {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 1050;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.fillStyle = 'rgb(20, 120, 160)';
    context.fillRect(0, 0, 1500, 1050);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
};

const createSharedBinder = async (page: Page): Promise<void> => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Trade night');
  await page.getByRole('radio', { name: /Compact 4/ }).check();
  await button(page, 'Create binder').click();
  await addCard(page, 'Mossfang');
  await page.getByRole('button', { name: /^Mossfang/ }).click();
  await button(page, 'Pocket 1, empty').click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: await createPicture(page),
  });
  await button(page, 'Save design').click();
  await expect(button(page, 'Remove design')).toBeVisible();
  await page.getByRole('link', { name: 'Back to binder' }).click();
  await button(page, 'Share').click();
};

const readLink = (page: Page) =>
  page.getByRole('textbox', { name: 'Link', exact: true }).inputValue();

const openAsVisitor = async (browser: Browser, url: string): Promise<Page> => {
  const context = await browser.newContext();
  const visitor = await context.newPage();
  await mockCatalog(visitor);
  await visitor.goto(url);
  return visitor;
};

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
  expect(requested.filter((address) => address.includes('/preview'))).not.toEqual([]);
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

  await visitor.getByRole('radio', { name: '3D' }).check();
  await expect(
    visitor.getByRole('img', { name: /3D view of Trade night/ }),
  ).toBeVisible();
  await expect(async () => {
    const box = await visitor.getByRole('img', { name: /3D view/ }).boundingBox();
    if (!box) throw new Error('Expected a scene');
    await visitor.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.38);
    await expect(details).toBeVisible({ timeout: 500 });
  }).toPass();
  await button(visitor, 'Close').click();
  await expect(details).toBeHidden();

  await button(page, 'Turn off link').click();
  await expect(page.getByText(/Nobody can open it/)).toBeVisible();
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
