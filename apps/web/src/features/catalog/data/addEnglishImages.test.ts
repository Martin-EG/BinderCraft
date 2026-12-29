import { expect, it } from 'vitest';

import { catalogPrinting, imagelessPrinting } from '../testing/catalogFixture';
import { addEnglishImages } from './addEnglishImages';

it('adds images only to Spanish cards without one', () => {
  const cards = [imagelessPrinting, catalogPrinting, {}];
  const [filled, ...others] = addEnglishImages(cards, { 'old-4': 'english' });

  expect(filled).toEqual({
    ...imagelessPrinting,
    catalog: { ...imagelessPrinting.catalog, imageUrl: 'english' },
  });
  expect(others).toEqual([catalogPrinting, {}]);
  expect(addEnglishImages(cards, {})).toEqual(cards);
});
