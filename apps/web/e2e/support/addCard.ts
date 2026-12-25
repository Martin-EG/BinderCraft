import type { Page } from '@playwright/test';

import { closeCards, openCards } from './cardSheet';

export const addCard = async (page: Page, name: string): Promise<void> => {
  await openCards(page);
  await page.getByRole('button', { name: 'Add a card' }).click();
  await page.getByRole('textbox', { name: 'Card name' }).fill(name);
  await page.getByRole('button', { exact: true, name: 'Save' }).click();
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).waitFor();
  await closeCards(page);
};
