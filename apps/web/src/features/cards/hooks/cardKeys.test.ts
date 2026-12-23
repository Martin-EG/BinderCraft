import { expect, it } from 'vitest';

import { cardKeys } from './cardKeys';

it('keeps photos outside card list invalidation', () => {
  expect(cardKeys.all).toEqual(['cards']);
  expect(cardKeys.original('a')).toEqual(['card-original', 'a']);
  expect(cardKeys.photos(['a', 'b'])).toEqual(['card-photos', 'a', 'b']);
});
