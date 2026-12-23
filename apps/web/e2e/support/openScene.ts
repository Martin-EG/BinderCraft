import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const openScene = async (page: Page): Promise<Locator> => {
  await page.getByRole('radio', { name: '3D' }).check();
  const scene = page.getByRole('img', { name: /3D view/ });
  // An unstarted canvas keeps its default width.
  await expect(scene.locator('canvas')).not.toHaveJSProperty('clientWidth', 300);
  await scene.scrollIntoViewIfNeeded();
  return scene;
};
