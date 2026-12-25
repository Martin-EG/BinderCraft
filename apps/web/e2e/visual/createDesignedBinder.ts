import type { Page } from '@playwright/test';

import { createPicture } from '../support/createPicture';
import { openArt } from '../support/pageOptions';
import { placeCatalogCard } from '../support/placeCatalogCard';
import { createBinder } from './createBinder';
import { saveArtwork } from './saveArtwork';

export const createDesignedBinder = async (page: Page): Promise<void> => {
  await createBinder(page, 'Compact 4');
  await placeCatalogCard(page, 1);
  await openArt(page);
  await saveArtwork(page, await createPicture(page));
};
