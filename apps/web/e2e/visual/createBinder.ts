import type { Page } from '@playwright/test';

export const createBinder = async (page: Page, layout: string): Promise<void> => {
  await page.goto('/binders/new');
  await page.getByRole('textbox', { name: 'Binder name' }).fill('Trade night');
  await page.getByRole('radio', { name: new RegExp(layout) }).check();
  await page.getByRole('button', { name: 'Create binder' }).click();
};
