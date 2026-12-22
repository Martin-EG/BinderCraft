import { expect, it } from 'vitest';

import { catalogPrinting } from '../testing/catalogFixture';
import { getCardImageUrls } from './getCardImageUrls';

it('builds image addresses only when the catalog has an image', () => {
  expect(getCardImageUrls(catalogPrinting)).toEqual({
    large: 'https://assets.tcgdex.net/en/old/4/high.webp',
    small: 'https://assets.tcgdex.net/en/old/4/low.webp',
  });
  expect(getCardImageUrls({})).toBeNull();
  expect(getCardImageUrls(null)).toBeNull();
});
