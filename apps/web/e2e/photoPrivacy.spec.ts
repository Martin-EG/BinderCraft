import { expect } from '@playwright/test';

import { addPhotoData } from './support/addPhotoData';
import { openCards } from './support/cardSheet';
import { test } from './support/test';

const HIDDEN_TEXT = 'GPS 19.4326 N';

test('uploads a turned photo without its location', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Private');
  await page.getByRole('button', { name: 'Create binder', exact: true }).click();
  await openCards(page);
  await page.getByRole('button', { name: 'Add a card', exact: true }).click();
  await page.getByRole('textbox', { name: 'Card name' }).fill('Snapshot');

  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 880;
    canvas.height = 630;
    canvas.getContext('2d')?.fillRect(0, 0, 440, 630);
    return canvas.toDataURL('image/jpeg');
  });
  const jpeg = Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
  const photo = addPhotoData(jpeg, HIDDEN_TEXT);
  expect(photo.includes(HIDDEN_TEXT)).toBe(true);

  await page
    .getByLabel('Photo (optional)')
    .setInputFiles({ name: 'card.jpg', mimeType: 'image/jpeg', buffer: photo });
  await expect(page.getByRole('img', { name: 'Cropped card photo' })).toBeVisible();
  const uploading = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('role=original'),
  );
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  const body = (await uploading).postDataBuffer() ?? Buffer.alloc(0);

  expect(body.includes(HIDDEN_TEXT)).toBe(false);
  expect(body.includes('card.jpg')).toBe(false);
  const start = body.indexOf(Buffer.from([0xff, 0xd8, 0xff]));
  const end = body.lastIndexOf(Buffer.from([0xff, 0xd9])) + 2;
  const stored = body.subarray(start, end).toString('base64');
  const size = await page.evaluate(async (content) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${content}`;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, stored);
  expect(size).toEqual([630, 880]);
});
