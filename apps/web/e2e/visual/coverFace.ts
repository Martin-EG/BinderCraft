import type { Page } from '@playwright/test';

import { openArt } from '../support/pageOptions';
import { createCornerBoard } from './createCornerBoard';
import { includeEmptyPockets } from './includeEmptyPockets';
import { saveArtwork } from './saveArtwork';

export const coverFace = async (
  page: Page,
  size: { readonly columns: number; readonly rows: number },
): Promise<void> => {
  await openArt(page);
  await includeEmptyPockets(page);
  await saveArtwork(page, await createCornerBoard(page, size));
  await page.getByRole('link', { name: 'Back to binder' }).click();
};
