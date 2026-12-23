import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { addCard } from './support/addCard';
import { test } from './support/test';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

const createBinder = async (page: Page, layout = /Compact 4/) => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Spatial');
  await page.getByRole('radio', { name: layout }).check();
  await button(page, 'Create binder').click();
  await addCard(page, 'Tidewhisk');
  await addCard(page, 'Mossfang');
  await button(page, /^Mossfang/).click();
  await button(page, 'Pocket 1, empty').click();
};

const openScene = async (page: Page) => {
  await page.getByRole('radio', { name: '3D' }).check();
  const scene = page.getByRole('img', { name: /3D view of Spatial/ });
  await expect(scene.locator('canvas')).toBeVisible();
  // An unstarted canvas keeps its default width and has no camera to control.
  await expect(scene.locator('canvas')).not.toHaveJSProperty('clientWidth', 300);
  await scene.scrollIntoViewIfNeeded();
  return scene;
};

const getPoint = async (page: Page, x: number, y: number) => {
  const box = await page.getByRole('img', { name: /3D view/ }).boundingBox();
  if (!box) throw new Error('Expected a scene');
  return { x: box.x + box.width * x, y: box.y + box.height * y };
};

test('shares cards and navigation between both views', async ({ page }) => {
  await createBinder(page);
  await openScene(page);
  const pocket = await getPoint(page, 0.62, 0.38);

  await expect(async () => {
    await page.mouse.click(pocket.x, pocket.y);
    await expect(
      page.getByText('Mossfang selected. Choose a pocket to move it.'),
    ).toBeVisible({ timeout: 500 });
  }).toPass();
  await button(page, 'Remove card').click();

  const start = await getPoint(page, 0.85, 0.5);
  const end = await getPoint(page, 0.3, 0.5);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText('Spread 2 of')).toBeVisible();

  await page.getByRole('radio', { name: 'Flat' }).check();
  await expect(page.getByRole('group', { name: 'Leaf 1 · back' })).toBeVisible();
  await button(page, 'Previous').click();
  await expect(button(page, 'Pocket 1, empty')).toBeVisible();
});

test('jumps between spreads with thumbnails and keeps the selection', async ({
  page,
}) => {
  await createBinder(page);
  await button(page, 'Pocket 1, Mossfang').click();
  await button(page, 'Go to spread 9: no cards').click();
  await expect(button(page, 'Go to spread 9: no cards')).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('Spread 9 of')).toBeVisible();
  await page
    .getByRole('group', { name: 'Leaf 9 · front' })
    .getByRole('button', { name: 'Pocket 2, empty' })
    .click();
  await expect(button(page, 'Go to spread 9: 1 card')).toBeVisible();

  await openScene(page);
  await button(page, 'Go to spread 1: no cards').click();
  await expect(page.getByText('Spread 1 of')).toBeVisible();
  await expect(button(page, 'Go to spread 1: no cards')).toBeInViewport();
});

test('drops a card on a 3D pocket', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Touch devices use select-then-place');
  await createBinder(page);
  const scene = await openScene(page);
  const box = await scene.boundingBox();
  if (!box) throw new Error('Expected a scene');
  await page.waitForTimeout(500);
  await button(page, /^Tidewhisk/).dragTo(scene, {
    targetPosition: { x: box.width * 0.62, y: box.height * 0.7 },
  });
  await page.getByRole('radio', { name: 'Flat' }).check();

  await expect(button(page, 'Pocket 3, Tidewhisk')).toBeVisible();
});

test('shows card details and drags the card to another pocket', async ({ page }) => {
  await createBinder(page);
  await openScene(page);
  const pocket = await getPoint(page, 0.62, 0.38);
  await expect(async () => {
    await page.mouse.click(pocket.x, pocket.y);
    await expect(button(page, 'Card details')).toBeVisible({ timeout: 500 });
  }).toPass();

  await button(page, 'Card details').click();
  const details = page.getByRole('dialog', { name: 'Mossfang' });
  await expect(details.getByText('Leaf 1 · front, pocket 1')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
  await details.getByRole('button', { name: 'Close' }).click();

  const start = await getPoint(page, 0.62, 0.38);
  const end = await getPoint(page, 0.62, 0.6);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText('Spread 1 of')).toBeVisible();
  await page.getByRole('radio', { name: 'Flat' }).check();
  await expect(button(page, 'Pocket 3, Mossfang')).toBeVisible();
  await expect(button(page, 'Pocket 1, empty')).toBeVisible();
});

test('selects a card in a toploader binder', async ({ page }) => {
  await createBinder(page, /Toploader 4/);
  await openScene(page);
  const pocket = await getPoint(page, 0.66, 0.38);

  await expect(async () => {
    await page.mouse.click(pocket.x, pocket.y);
    await expect(button(page, 'Card details')).toBeVisible({ timeout: 500 });
  }).toPass();
  await button(page, 'Next').click();
  await expect(page.getByText('Spread 2 of')).toBeVisible();
});

test('moves the zoomed view by dragging a page', async ({ page }) => {
  await createBinder(page);
  const scene = await openScene(page);
  await button(page, 'Zoom in').click();
  await button(page, 'Zoom in').click();
  await expect(page.getByText('Drag to move the view.')).toBeVisible();
  await scene.scrollIntoViewIfNeeded();
  const start = await getPoint(page, 0.7, 0.5);
  const end = await getPoint(page, 0.95, 0.5);
  const before = await scene.screenshot();
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText('Spread 1 of')).toBeVisible();
  expect((await scene.screenshot()).equals(before)).toBe(false);

  await button(page, 'Move left').click();
  await button(page, 'Reset view').click();
  await expect(button(page, 'Move left')).toHaveCount(0);
});

test('closes, opens and stays accessible', async ({ page }) => {
  await createBinder(page);
  await openScene(page);
  await button(page, 'Close binder').click();
  await expect(button(page, 'Open binder')).toBeVisible();
  await button(page, 'Next').click();
  await expect(button(page, 'Close binder')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, nodes }) => ({ id, html: nodes[0]?.html }))).toEqual([]);
});

test('returns to the flat view after losing the graphics context', async ({ page }) => {
  await createBinder(page);
  const scene = await openScene(page);
  await scene.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  });

  await expect(page.getByText('The 3D view is not available')).toBeVisible();
  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
});

test('works without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      return type.startsWith('webgl')
        ? null
        : Reflect.apply(getContext, this, [type, ...rest]);
    } as typeof getContext;
  });
  await createBinder(page);
  await page.getByRole('radio', { name: '3D' }).click();

  await expect(page.getByText('The 3D view is not available')).toBeVisible();
  await expect(button(page, 'Pocket 1, Mossfang')).toBeVisible();
});
