import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { unzipSync } from 'fflate';
import { readFile, writeFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';

import { addCard } from './support/addCard';
import { test } from './support/test';

const createCheckerboard = async (
  page: Page,
  lightColor = 'rgb(250, 190, 60)',
): Promise<Buffer> => {
  const dataUrl = await page.evaluate((light) => {
    const cell = 75;
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 1050;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    for (let row = 0; row < canvas.height / cell; row += 1) {
      for (let column = 0; column < canvas.width / cell; column += 1) {
        const isDark = (row + column) % 2 === 0;
        context.fillStyle = isDark ? 'rgb(20, 40, 120)' : light;
        context.fillRect(column * cell, row * cell, cell, cell);
      }
    }
    return canvas.toDataURL('image/png');
  }, lightColor);
  return Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
};

const createSolidImage = async (page: Page, color: string): Promise<Buffer> => {
  const dataUrl = await page.evaluate((fill) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 1050;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.fillStyle = fill;
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }, color);
  return Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
};

const compareRed = async (
  page: Page,
  printed: Uint8Array | undefined,
  preview: Uint8Array,
) =>
  page.evaluate(
    async (images) => {
      const [first, second] = await Promise.all(
        images.map(async (image) => {
          const bitmap = await createImageBitmap(new Blob([new Uint8Array(image)]));
          const canvas = new OffscreenCanvas(100, 140);
          const context = canvas.getContext('2d');
          if (context) context.imageSmoothingQuality = 'high';
          context?.drawImage(bitmap, 0, 0, 100, 140);
          return context?.getImageData(0, 0, 100, 140).data ?? new Uint8ClampedArray();
        }),
      );
      const isRed = (data: Uint8ClampedArray | undefined, index: number) =>
        (data?.[index * 4] ?? 0) > (data?.[index * 4 + 1] ?? 0);
      const pixels = Array.from({ length: 14_000 }, (_, index) => index);
      return {
        different: pixels.filter((index) => isRed(first, index) !== isRed(second, index))
          .length,
        red: pixels.filter((index) => isRed(first, index)).length,
      };
    },
    [[...(printed ?? [])], [...preview]],
  );
const openArtwork = async (page: Page) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Artwork');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'checkerboard.png',
    mimeType: 'image/png',
    buffer: await createCheckerboard(page),
  });
  await expect(page.getByText('2 inserts')).toBeVisible();
};

const download = async (page: Page, name: string) => {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name }).click();
  const file = await pending;
  return { bytes: await readFile(await file.path()), name: file.suggestedFilename() };
};

test('exports aligned inserts from one image', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('radio', { name: /Keep all artwork/ }).check();
  await expect(page.getByText('Prints at 300 PPI.')).toBeVisible();
  const { bytes, name } = await download(page, 'Download PNGs and PDF');
  const files = unzipSync(bytes);
  const inserts = ['column-1', 'column-2'].map(
    (column) => files[`inserts/leaf-01-front-row-1-${column}.png`],
  );

  expect(name).toBe('bindercraft-leaf-1-front.zip');
  const edges = await page.evaluate(
    async (images) =>
      Promise.all(
        images.map(async (image) => {
          const bitmap = await createImageBitmap(new Blob([new Uint8Array(image)]));
          const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
          const context = canvas.getContext('2d');
          context?.drawImage(bitmap, 0, 0);
          const readColor = (x: number, y: number) => [
            ...(context?.getImageData(x, y, 1, 1).data ?? []),
          ];
          return {
            size: [bitmap.width, bitmap.height],
            left: readColor(0, 10),
            right: readColor(bitmap.width - 1, 10),
          };
        }),
      ),
    inserts.map((insert) => [...(insert ?? [])]),
  );
  const dark = [20, 40, 120, 255];
  const light = [250, 190, 60, 255];

  expect(edges).toEqual([
    { size: [750, 1050], left: dark, right: light },
    { size: [750, 1050], left: dark, right: light },
  ]);
});

test('downloads exact A4 and Letter documents', async ({ page }) => {
  await openArtwork(page);
  for (const [paper, width, height] of [
    ['US Letter', 612, 792],
    ['A4', 595.2756, 841.8898],
  ] as const) {
    await page.getByRole('radio', { name: paper }).check();
    const { bytes } = await download(page, 'Download PDF');
    const [sheet] = (await PDFDocument.load(bytes)).getPages();

    expect(sheet?.getWidth()).toBeCloseTo(width, 3);
    expect(sheet?.getHeight()).toBeCloseTo(height, 3);
  }
});

test('saves, reopens, duplicates and removes a design', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('radio', { name: /Keep all artwork/ }).check();
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('radio', { name: /Keep all artwork/ })).toBeChecked();
  await expect(page.getByText('2 inserts')).toBeVisible();
  await page.getByRole('link', { name: 'Back to binder' }).click();
  const pocket = page.getByRole('button', { name: 'Pocket 1, artwork' });
  await expect(pocket).toBeVisible();
  await expect
    .poll(() =>
      pocket.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(1500);

  await page.goto('/');
  await page.getByRole('button', { name: /Duplicate/ }).click();
  await page.getByRole('link', { name: /Artwork copy/ }).click();
  await expect(pocket).toBeVisible();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { name: 'Remove design' }).click();
  await page.getByRole('button', { exact: true, name: 'Delete' }).click();
  await expect(page.getByRole('button', { name: 'Pocket 1, empty' })).toBeVisible();

  await page.goto('/');
  await page.getByRole('link', { name: 'Open Artwork', exact: true }).click();
  await expect(pocket).toBeVisible();
});

test('places different images on one page', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('button', { name: 'Save design' }).click();
  await page.getByRole('button', { name: 'Add artwork' }).click();
  await expect(
    page.getByRole('button', { name: 'Pocket 1, used by artwork 1' }),
  ).toBeVisible();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'second.png',
    mimeType: 'image/png',
    buffer: await createCheckerboard(page, 'rgb(240, 90, 110)'),
  });
  await expect(
    page.getByRole('button', { exact: true, name: 'second.png' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(
    page.getByRole('button', { exact: true, name: 'Artwork 2' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { exact: true, name: 'Artwork 2' }),
  ).toBeVisible();

  await expect(page.getByRole('radio', { name: 'Whole page' })).toBeChecked();
  await expect(page.getByText('4 inserts')).toBeVisible();
  const { bytes } = await download(page, 'Download PNGs and PDF');
  const files = unzipSync(bytes);
  const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']));
  const pdf = await PDFDocument.load(files['print.pdf'] ?? new Uint8Array());
  expect(pdf.getPageCount()).toBe(1);
  expect(
    manifest.panels.map(({ artwork, pocket }: Record<string, number>) => [
      pocket,
      artwork,
    ]),
  ).toEqual([
    [1, 1],
    [2, 1],
    [4, 2],
    [5, 2],
  ]);

  await page.getByRole('link', { name: 'Back to binder' }).click();
  const artworks = page.getByRole('button', { name: /^Pocket \d, artwork$/ });
  await expect(artworks).toHaveCount(4);
  const images = await artworks
    .locator('img')
    .evaluateAll((elements: HTMLImageElement[]) => elements.map(({ src }) => src));
  expect(new Set(images).size).toBe(2);

  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { exact: true, name: 'Artwork 2' }).click();
  await page.getByRole('button', { name: 'Remove design' }).click();
  await page.getByRole('button', { exact: true, name: 'Delete' }).click();
  await expect(artworks).toHaveCount(2);
});

test('creates a prompt that surrounds a card', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Prompt');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await addCard(page, 'Mossfang');
  await page.getByRole('button', { name: /^Mossfang/ }).click();
  await page.getByRole('button', { name: 'Pocket 5, empty' }).click();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { name: 'Create a prompt' }).click();
  const dialog = page.getByRole('dialog', { name: 'Extended art prompt' });
  await expect(dialog.getByText('The art will cover 2 pockets.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Use all empty pockets' }).click();
  await expect(dialog.getByText('The art will cover 8 pockets.')).toBeVisible();
  await dialog.getByRole('textbox', { name: /Scene/ }).fill('A misty lake');
  const results = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(results.violations).toEqual([]);

  const pending = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download as text' }).click();
  const file = await pending;
  const text = await readFile(await file.path(), 'utf8');
  expect(text).toBe(await dialog.getByRole('textbox', { name: 'Prompt' }).inputValue());
  expect(text).toContain('A misty lake');
  expect(text).toContain('The real card will sit inside the image');
  expect(text).toContain('[4] [THE CARD] [6]');
  expect(text).toContain('left edge of the card: continues into pocket 4');
  expect(text).toContain('No second character');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByText('Add or show a layer to export.')).toBeVisible();
});

test('creates a page picture with the card in place', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Page picture');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('radio', { name: 'Pokémon catalog' }).check();
  await page.getByRole('searchbox').fill('sparkit 4/102');
  await page.getByRole('button', { name: /Old set · 4\/102/ }).click();
  await page.getByRole('button', { name: 'Pocket 5, empty' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { name: 'Create a prompt' }).click();
  const dialog = page.getByRole('dialog', { name: 'Extended art prompt' });
  await dialog.getByRole('button', { name: 'Use all empty pockets' }).click();
  await expect(dialog.getByRole('textbox', { name: 'Prompt' })).toHaveValue(
    /Outpaint the attached picture/,
  );
  await dialog.getByRole('radio', { name: /Card as reference/ }).check();
  await expect(dialog.getByRole('textbox', { name: 'Prompt' })).toHaveValue(
    /only as a reference/,
  );
  await expect(
    dialog.getByRole('button', { name: 'Download page picture' }),
  ).toBeVisible();
  await dialog.getByRole('radio', { name: /Original scenery/ }).check();
  await expect(dialog.getByRole('textbox', { name: 'Prompt' })).toHaveValue(
    /Create one original landscape/,
  );
  await expect(
    dialog.getByRole('button', { name: 'Download page picture' }),
  ).toBeHidden();
  const originalResults = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(originalResults.violations).toEqual([]);
  await dialog.getByRole('radio', { name: /The artwork/ }).check();
  const results = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(results.violations).toEqual([]);

  const pending = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download page picture' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('bindercraft-page-picture.png');
  const bytes = [...(await readFile(await file.path()))];
  const picture = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context?.drawImage(bitmap, 0, 0);
    const read = (x: number, y: number) => [
      ...(context?.getImageData(x, y, 1, 1).data ?? []),
    ];
    return {
      card: read(1200, 1600),
      frame: read(832, 1600),
      page: read(400, 500),
      size: [bitmap.width, bitmap.height],
    };
  }, bytes);
  expect(picture).toEqual({
    card: [204, 51, 51, 255],
    frame: [255, 255, 255, 255],
    page: [255, 255, 255, 255],
    size: [2404, 3294],
  });
  await expect(dialog.getByText('Page picture downloaded.')).toBeVisible();
});

test('places the result of a page picture beside its card', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Beside');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('radio', { name: 'Pokémon catalog' }).check();
  await page.getByRole('searchbox').fill('sparkit 4/102');
  await page.getByRole('button', { name: /Old set · 4\/102/ }).click();
  await page.getByRole('button', { name: 'Pocket 3, empty' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { name: 'Create a prompt' }).click();
  const dialog = page.getByRole('dialog', { name: 'Extended art prompt' });
  await expect(dialog.getByText('The art will cover 2 pockets.')).toBeVisible();

  const pending = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download page picture' }).click();
  const file = await pending;
  const buffer = await readFile(await file.path());
  expect([buffer.readUInt32BE(16), buffer.readUInt32BE(20)]).toEqual([2404, 1050]);

  await dialog
    .getByLabel(/Add the finished picture/)
    .setInputFiles({ buffer, mimeType: 'image/png', name: 'result.png' });
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('slider', { name: 'Size' })).toHaveValue('100');
  await expect(page.getByRole('slider', { name: 'Horizontal position' })).toHaveValue(
    '76',
  );
});

test('lines up a finished picture that drifted', async ({ page }) => {
  const shapes = Array.from({ length: 40 }, (_, index) => {
    const color = `hsl(${(index * 67) % 360} 80% ${20 + ((index * 29) % 60)}%)`;
    const place = `x="${(index * 137) % 520}" y="${(index * 211) % 740}"`;
    return `<rect ${place} width="110" height="90" fill="${color}"/>`;
  });
  await page.route('https://assets.tcgdex.net/**', (route) =>
    route.fulfill({
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="825">${shapes.join('')}</svg>`,
      contentType: 'image/svg+xml',
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Drift');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('radio', { name: 'Pokémon catalog' }).check();
  await page.getByRole('searchbox').fill('sparkit 4/102');
  await page.getByRole('button', { name: /Old set · 4\/102/ }).click();
  await page.getByRole('button', { name: 'Pocket 5, empty' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('button', { name: 'Create a prompt' }).click();
  const dialog = page.getByRole('dialog', { name: 'Extended art prompt' });
  await dialog.getByRole('button', { name: 'Use all empty pockets' }).click();
  const pending = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download page picture' }).click();
  const file = await pending;
  const original = [...(await readFile(await file.path()))];
  const drifted = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d')?.drawImage(bitmap, -20, -50);
    return canvas.toDataURL('image/png');
  }, original);

  await dialog.getByLabel(/Add the finished picture/).setInputFiles({
    buffer: Buffer.from(drifted.split(',')[1] ?? '', 'base64'),
    mimeType: 'image/png',
    name: 'result.png',
  });
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('slider', { name: 'Size' })).toHaveValue('103');
  await expect(page.getByRole('slider', { name: 'Vertical position' })).toHaveValue('52');
});

test('accepts an image dropped on the field', async ({ isMobile, page }, testInfo) => {
  test.skip(isMobile, 'Touch devices choose files');
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Drop');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('link', { name: 'Design art' }).click();
  const path = testInfo.outputPath('dropped.png');
  await writeFile(path, await createCheckerboard(page));
  const prompt = page.getByText('Drag an image here');
  await prompt.scrollIntoViewIfNeeded();
  const box = await prompt.boundingBox();
  if (!box) throw new Error('Expected a visible field');
  const session = await page.context().newCDPSession(page);
  for (const type of ['dragEnter', 'dragOver', 'drop'] as const) {
    await session.send('Input.dispatchDragEvent', {
      type,
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      data: { items: [], files: [path], dragOperationsMask: 1 },
    });
  }

  await expect(
    page.getByRole('button', { exact: true, name: 'dropped.png' }),
  ).toBeVisible();
  await expect(page.getByText('2 inserts')).toBeVisible();
});

test('combines, reopens and prints several layers', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('radio', { name: /Keep all artwork/ }).check();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'top.png',
    mimeType: 'image/png',
    buffer: await createSolidImage(page, 'rgb(255, 0, 0)'),
  });
  await expect(page.getByRole('heading', { name: 'Settings for top.png' })).toBeVisible();
  await page.getByRole('slider', { name: 'Horizontal position' }).fill('25');
  await page.getByRole('slider', { name: 'Rotation' }).fill('90');
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('slider', { name: 'Rotation' })).toHaveValue('90');
  await expect(page.getByRole('slider', { name: 'Horizontal position' })).toHaveValue(
    '25',
  );
  const { bytes } = await download(page, 'Download PNGs and PDF');
  const insert = unzipSync(bytes)['inserts/leaf-01-front-row-1-column-1.png'];
  const colors = await page.evaluate(
    async (image) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(image)]));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      context?.drawImage(bitmap, 0, 0);
      return [
        [375, 525],
        [375, 160],
        [40, 525],
      ].map(([x = 0, y = 0]) => [...(context?.getImageData(x, y, 1, 1).data ?? [])]);
    },
    [...(insert ?? [])],
  );
  const red = [255, 0, 0, 255];
  expect(colors.slice(0, 2)).toEqual([red, red]);
  expect(colors[2]).not.toEqual(red);

  await page.getByRole('button', { name: 'Hide top.png' }).click();
  await page.getByRole('button', { name: 'Lock top.png' }).click();
  await expect(page.getByRole('button', { name: 'Delete layer' })).toBeDisabled();
  await expect(page.getByText('Not saved yet')).toBeVisible();
});

test('combines text and a background color', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Text');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('radio', { name: /Keep all artwork/ }).check();
  await page.getByRole('button', { name: 'Add text' }).click();
  await page.getByRole('textbox', { name: 'Text' }).fill('HHHH\nHH');
  await page.getByRole('combobox', { name: 'Alignment' }).selectOption('left');
  await page.getByLabel('Color', { exact: true }).fill('#ff0000');
  await page.getByRole('slider', { name: 'Size' }).fill('200');
  await page.getByRole('button', { name: 'Add background color' }).click();
  await page.getByLabel('Color', { exact: true }).fill('#00ff00');
  await expect(page.getByText('Text and colors print at full quality.')).toBeVisible();
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { exact: true, name: 'HHHH' }).click();
  await expect(page.getByRole('textbox', { name: 'Text' })).toHaveValue('HHHH\nHH');
  const { bytes } = await download(page, 'Download PNGs and PDF');
  const printed = unzipSync(bytes)['inserts/leaf-01-front-row-1-column-1.png'];
  await page.getByRole('button', { name: 'Lock HHHH' }).click();
  const insert = page.getByRole('button', { name: 'Pocket 1, included' });
  await insert.scrollIntoViewIfNeeded();
  const preview = await insert.locator('> span').screenshot();
  const difference = await compareRed(page, printed, preview);

  expect(difference.red).toBeGreaterThan(1000);
  expect(difference.different).toBeLessThan(difference.red * 0.12);
});

test('cuts an image to the same shape on screen and in print', async ({ page }) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Shapes');
  await page.getByRole('button', { name: 'Create binder' }).click();
  await page.getByRole('link', { name: 'Design art' }).click();
  await page.getByRole('radio', { name: /Keep all artwork/ }).check();
  await page.getByLabel('Add an image').setInputFiles({
    name: 'red.png',
    mimeType: 'image/png',
    buffer: await createSolidImage(page, 'rgb(255, 0, 0)'),
  });
  await page.getByRole('combobox', { name: 'Shape' }).selectOption('star');
  await page.getByRole('slider', { name: 'Rotation' }).fill('20');
  await page.getByRole('button', { name: 'Add background color' }).click();
  await page.getByLabel('Color', { exact: true }).fill('#00ff00');
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { exact: true, name: 'red.png' }).click();
  await expect(page.getByRole('combobox', { name: 'Shape' })).toHaveValue('star');
  const { bytes } = await download(page, 'Download PNGs and PDF');
  const printed = unzipSync(bytes)['inserts/leaf-01-front-row-1-column-1.png'];
  await page.getByRole('button', { name: 'Lock red.png' }).click();
  const insert = page.getByRole('button', { name: 'Pocket 1, included' });
  await insert.scrollIntoViewIfNeeded();
  const preview = await insert.locator('> span').screenshot();
  const difference = await compareRed(page, printed, preview);

  expect(difference.red).toBeGreaterThan(1000);
  expect(difference.red).toBeLessThan(10_000);
  expect(difference.different).toBeLessThan(difference.red * 0.06);
});

test('shows every font with its own letters', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('button', { name: 'Add text' }).click();
  const field = page.getByRole('combobox', { name: 'Font' });
  const text = page.locator('button svg text').first();
  const fonts = await field
    .locator('option')
    .evaluateAll((options) =>
      options.map((option) => (option as HTMLOptionElement).value),
    );
  expect(fonts).toHaveLength(9);

  for (const font of fonts) {
    await field.selectOption(font);
    for (const weight of ['regular', 'bold']) {
      await page.getByRole('combobox', { name: 'Weight' }).selectOption(weight);
      const statuses = await text.evaluate(async (element) => {
        const { fontFamily, fontWeight } = getComputedStyle(element);
        const faces = await document.fonts.load(
          `${fontWeight} 100px ${fontFamily}`,
          'Aé',
        );
        return faces.map(({ status }) => status);
      });
      expect(statuses, `${font} ${weight}`).toContain('loaded');
      await expect(async () => {
        const [graphic, left, right] = await Promise.all([
          page
            .locator('button svg:has(text)')
            .first()
            .evaluate((element) => ({
              width: (element as SVGSVGElement).clientWidth,
            })),
          page.locator('[data-handle="0"]').boundingBox(),
          page.locator('[data-handle="1"]').boundingBox(),
        ]);
        const frameWidth = (right?.x ?? 0) - (left?.x ?? 0);
        // Pocket borders make the preview up to 3 px narrower than the frame.
        expect(Math.abs(frameWidth - graphic.width)).toBeLessThan(4);
      }).toPass({ timeout: 3000 });
    }
  }
});

test('drags a layer on the page and undoes it', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('button', { name: 'Add text' }).click();
  await page.getByRole('button', { exact: true, name: 'checkerboard.png' }).click();
  const position = page.getByRole('slider', { name: 'Horizontal position' });
  const pocket = page.getByRole('button', { name: 'Pocket 1, included' });
  await pocket.scrollIntoViewIfNeeded();
  const text = page.locator('button svg text').first();
  const before = await text.boundingBox();
  const area = await pocket.boundingBox();
  if (!before || !area) throw new Error('Expected text on the page');
  const start = { x: before.x + 6, y: before.y + before.height / 2 };
  await page.keyboard.down('Alt');
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 20, start.y + 20, { steps: 4 });
  await page.mouse.move(start.x - 30, start.y + 40, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.up('Alt');

  const after = await text.boundingBox();
  expect((after?.x ?? 0) - before.x).toBeCloseTo(-30, -0.5);
  expect((after?.y ?? 0) - before.y).toBeCloseTo(40, -0.5);
  await expect(pocket).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('heading', { name: 'Settings for Your text' }),
  ).toBeVisible();
  await expect(position).not.toHaveValue('50');

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(position).toHaveValue('50');
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(position).not.toHaveValue('50');
});

test('snaps, resizes and rotates a layer on the page', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('button', { name: 'Add text' }).click();
  const getSlider = (name: string) => page.getByRole('slider', { name });
  await getSlider('Horizontal position').fill('56');
  await page.getByRole('button', { name: 'Pocket 1, included' }).scrollIntoViewIfNeeded();
  const getCenter = async (selector: string) => {
    const box = await page.locator(selector).first().boundingBox();
    if (!box) throw new Error(`Expected ${selector}`);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const move = async (selector: string, x: number, y: number) => {
    const start = await getCenter(selector);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + x, start.y + y, { steps: 5 });
  };
  const area = await page.getByRole('group', { name: 'Leaf 1 · front' }).boundingBox();
  const pixelsPerPercent = ((area?.width ?? 0) / 240) * 1.335;

  await move('button svg text', -6 * pixelsPerPercent - 3, 0);
  await expect(page.locator('line')).not.toHaveCount(0);
  await page.mouse.up();
  await expect(page.locator('line')).toHaveCount(0);
  await expect(getSlider('Horizontal position')).toHaveValue('50');

  await move('button svg text', 30, 0);
  await page.mouse.up();
  await expect(getSlider('Horizontal position')).not.toHaveValue('50');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(getSlider('Horizontal position')).toHaveValue('50');

  await move('[data-handle="2"]', 40, 20);
  await page.mouse.up();
  expect(Number(await getSlider('Size').inputValue())).toBeGreaterThan(110);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(getSlider('Size')).toHaveValue('100');

  const corner = await getCenter('[data-handle="2"]');
  const opposite = await getCenter('[data-handle="0"]');
  const handle = await getCenter('[data-handle="rotate"]');
  const center = { x: (corner.x + opposite.x) / 2, y: (corner.y + opposite.y) / 2 };
  const radius = center.y - handle.y;
  await move('[data-handle="rotate"]', center.x + radius - handle.x, radius);
  await page.mouse.up();
  await expect(getSlider('Rotation')).toHaveValue('90');
  await expect(page.getByRole('button', { name: 'Pocket 1, included' })).toBeVisible();
});

test('drags a layer with a finger without scrolling', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'Needs a touch screen');
  await openArtwork(page);
  const pocket = page.getByRole('button', { name: 'Pocket 1, included' });
  const area = await pocket.boundingBox();
  if (!area) throw new Error('Expected a pocket');
  const x = area.x + area.width / 2;
  const y = area.y + area.height / 2;
  const session = await page.context().newCDPSession(page);
  const touch = (type: 'touchEnd' | 'touchMove' | 'touchStart', offset?: number) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: offset === undefined ? [] : [{ x, y: y - offset }],
    });
  await touch('touchStart', 0);
  for (const offset of [10, 20, 40, 60]) await touch('touchMove', offset);
  await touch('touchEnd');

  await expect(page.getByRole('slider', { name: 'Vertical position' })).not.toHaveValue(
    '50',
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(pocket).toHaveAttribute('aria-pressed', 'true');
});

test('fits long file names on the screen', async ({ page }) => {
  await openArtwork(page);
  const name = `${'long-name-'.repeat(11)}.png`;
  await page.getByLabel('Add an image').setInputFiles({
    name,
    mimeType: 'image/png',
    buffer: await createSolidImage(page, 'rgb(255, 0, 0)'),
  });
  await expect(page.getByRole('button', { exact: true, name })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBe(0);
});

test('scrolls the controls while the page stays in view', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Small screens scroll as one page');
  await openArtwork(page);
  const pocket = page.getByRole('button', { name: /^Pocket 1, / });
  const save = page.getByRole('button', { name: 'Save design' });
  await page.getByRole('heading', { name: 'Layers' }).hover();
  await expect(save).not.toBeInViewport();
  const before = await pocket.boundingBox();

  await page.mouse.wheel(0, 500);
  await expect(page.getByRole('heading', { name: 'Layers' })).not.toBeInViewport();
  expect(await pocket.boundingBox()).toEqual(before);
  await save.focus();
  await expect(save).toBeInViewport({ ratio: 1 });
});

test('asks before leaving an unsaved design', async ({ page }) => {
  await openArtwork(page);
  await page.getByRole('button', { name: 'Back to binder' }).click();
  await page.getByRole('button', { name: 'Leave' }).click();

  await expect(page.getByRole('button', { name: 'Pocket 1, empty' })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has an accessible artwork screen in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await openArtwork(page);
    const { violations } = await new AxeBuilder({ page }).analyze();

    expect(violations.map(({ id, nodes }) => ({ id, html: nodes[0]?.html }))).toEqual([]);
  });
}
