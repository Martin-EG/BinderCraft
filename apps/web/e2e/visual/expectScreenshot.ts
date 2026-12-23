import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const expectScreenshot = async (page: Page, name: string): Promise<void> => {
  const images = page.locator('img:visible');
  await expect
    .poll(() =>
      images.evaluateAll((elements) =>
        elements.every((element) => (element as HTMLImageElement).naturalWidth > 0),
      ),
    )
    .toBe(true);
  await page.mouse.move(0, 0);
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
};
