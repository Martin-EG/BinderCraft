import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const includeEmptyPockets = async (page: Page): Promise<void> => {
  await expect(page.getByRole('button', { name: /, included$/ }).first()).toBeVisible();
  const excluded = page.getByRole('button', { name: /, not included$/ });
  for (let count = await excluded.count(); count > 0; count -= 1) {
    await excluded.first().click();
    await expect(excluded).toHaveCount(count - 1);
  }
};
