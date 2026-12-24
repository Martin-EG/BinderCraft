import type { PagePicture } from '../types/artPrompt';
import { describePromptArea } from './describePromptArea';

export const describeCoveredPlaces = (
  picture: Pick<PagePicture, 'height' | 'otherCards' | 'width'>,
): readonly string[] =>
  picture.otherCards
    .filter(
      ({ bottom, left, right, top }) =>
        right > 0 && bottom > 0 && left < picture.width && top < picture.height,
    )
    .map((area) => `A place ${describePromptArea(area, picture)}.`);
