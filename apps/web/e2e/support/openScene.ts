import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { chooseView } from './pageOptions';

export const openScene = async (page: Page): Promise<Locator> => {
  await chooseView(page, '3D');
  const scene = page.getByRole('img', { name: /3D view/ });
  // An unstarted canvas keeps its default width.
  await expect(scene.locator('canvas')).not.toHaveJSProperty('clientWidth', 300);
  await scene.scrollIntoViewIfNeeded();
  return scene;
};
