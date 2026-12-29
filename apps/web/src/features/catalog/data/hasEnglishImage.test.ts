import { expect, it } from 'vitest';

import { catalogPrinting } from '../testing/catalogFixture';
import { hasEnglishImage } from './hasEnglishImage';

const { catalog } = catalogPrinting;
const spanish = { ...catalog, language: 'es' } as const;
const photo = { assetId: 'a', framing: { horizontal: 50, vertical: 50, zoom: 100 } };

it('recognizes an English image on a card in another language', () => {
  expect(hasEnglishImage({ catalog: spanish })).toBe(true);
  expect(hasEnglishImage({ catalog })).toBe(false);
  expect(
    hasEnglishImage({
      catalog: { ...spanish, imageUrl: 'https://assets.tcgdex.net/es/old/4' },
    }),
  ).toBe(false);
});

it('ignores cards that show a photo or no image', () => {
  expect(hasEnglishImage({ catalog: spanish, photo })).toBe(false);
  expect(hasEnglishImage({ catalog: { ...spanish, imageUrl: null } })).toBe(false);
  expect(hasEnglishImage({})).toBe(false);
  expect(hasEnglishImage(null)).toBe(false);
});
