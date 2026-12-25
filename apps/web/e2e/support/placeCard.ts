import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { closeCards } from './cardSheet';
import { isPhone } from './isPhone';

export const placeCard = async (
  page: Page,
  card: RegExp,
  pocket: number,
): Promise<void> => {
  const cardButton = page.getByRole('button', { name: card });
  const emptyPocket = page.getByRole('button', { name: `Pocket ${pocket}, empty` });
  await closeCards(page);
  const steps = isPhone(page) ? [emptyPocket, cardButton] : [cardButton, emptyPocket];
  for (const step of steps) await step.click();
  await expect(emptyPocket).toHaveCount(0);
  await closeCards(page);
};
