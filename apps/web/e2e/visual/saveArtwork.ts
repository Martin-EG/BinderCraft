import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const saveArtwork = async (page: Page, picture: Buffer): Promise<void> => {
  await page.getByLabel('Add an image').setInputFiles({
    name: 'art.png',
    mimeType: 'image/png',
    buffer: picture,
  });
  await page.getByRole('button', { name: 'Save design' }).click();
  await expect(page.getByRole('button', { name: 'Remove design' })).toBeVisible();
};
