import type { Page } from '@playwright/test';

import { closeCards } from './cardSheet';
import { isPhone } from './isPhone';

const getSheet = (page: Page) => page.getByRole('dialog', { name: 'Page options' });

export const openPageOptions = async (page: Page): Promise<void> => {
  if (!isPhone(page) || (await getSheet(page).isVisible())) return;
  await closeCards(page);
  await page.getByRole('button', { name: 'Page options' }).click();
};

const closePageOptions = async (page: Page): Promise<void> => {
  if (!(await getSheet(page).isVisible())) return;
  await getSheet(page).getByRole('button', { name: 'Close' }).click();
};

export const openArt = async (page: Page): Promise<void> => {
  await openPageOptions(page);
  await page.getByRole('link', { name: 'Design art' }).first().click();
};

export const chooseView = async (page: Page, view: '3D' | 'Flat'): Promise<void> => {
  await openPageOptions(page);
  await page.getByRole('radio', { name: view }).click();
  await closePageOptions(page);
};
