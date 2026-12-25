import type { Page } from '@playwright/test';

import { isPhone } from './isPhone';

const getSheet = (page: Page) =>
  page.getByRole('dialog', { name: /choose a card|^Cards$/ });

// A phone shows the cards in a sheet, and a wide screen shows them beside the binder.
export const openCards = async (page: Page): Promise<void> => {
  if (!isPhone(page) || (await getSheet(page).isVisible())) return;
  await page.getByRole('button', { exact: true, name: 'Cards' }).click();
  await getSheet(page).waitFor();
};

export const closeCards = async (page: Page): Promise<void> => {
  if (!(await getSheet(page).isVisible())) return;
  await getSheet(page).getByRole('button', { exact: true, name: 'Close' }).click();
  await getSheet(page).waitFor({ state: 'hidden' });
};
