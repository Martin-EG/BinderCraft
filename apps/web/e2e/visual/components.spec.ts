import { expect, test } from '@playwright/test';

import { listStories } from './listStories';

for (const colorMode of ['light', 'dark'] as const) {
  test(`shows every shared component in ${colorMode}`, async ({ page, request }) => {
    const stories = await listStories(request);
    expect(stories).not.toHaveLength(0);

    for (const id of stories) {
      await test.step(id, async () => {
        await page.goto(`/iframe.html?id=${id}&globals=colorMode:${colorMode}`);
        await expect(page.locator('body')).toHaveClass(/sb-show-main/);
        await page.evaluate(() => document.fonts.ready);
        await expect.soft(page).toHaveScreenshot(`${id}-${colorMode}.png`);
      });
    }
  });
}
