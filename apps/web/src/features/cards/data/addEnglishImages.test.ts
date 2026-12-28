import { expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { imagelessCard, pickedCard } from '../testing/pickedCard';
import { addEnglishImages } from './addEnglishImages';

it('adds images only to Spanish cards without one', () => {
  const cards = [imagelessCard, pickedCard, photoCard];
  const [filled, ...others] = addEnglishImages(cards, { 'old-4': 'english' });

  expect(filled).toEqual({
    ...imagelessCard,
    catalog: { ...imagelessCard.catalog, imageUrl: 'english' },
  });
  expect(others).toEqual([pickedCard, photoCard]);
  expect(addEnglishImages(cards, {})).toEqual(cards);
});
