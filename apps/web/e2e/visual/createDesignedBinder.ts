import type { Page } from '@playwright/test';

import { createPicture } from '../support/createPicture';
import { createBinder } from './createBinder';
import { placeCatalogCard } from './placeCatalogCard';
import { saveArtwork } from './saveArtwork';

export const createDesignedBinder = async (page: Page): Promise<void> => {
  await createBinder(page, 'Compact 4');
  await placeCatalogCard(page);
  await page.getByRole('link', { name: 'Design art' }).click();
  await saveArtwork(page, await createPicture(page));
};
