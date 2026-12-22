import { describe, expect, it } from 'vitest';

import { filterCards } from './filterCards';

const cards = [
  { id: '1', name: 'Mossfang', setName: 'Forest', collectorNumber: '12/90' },
  { id: '2', name: 'Tidewhisk', setName: 'Ocean', collectorNumber: '12/40' },
];

describe('filterCards', () => {
  it.each([
    ['', ['1', '2']],
    ['MOSS', ['1']],
    ['ocean', ['2']],
    ['12/', ['1', '2']],
    ['12 forest', ['1']],
    ['missing', []],
  ])('matches %j', (query, expected) => {
    expect(filterCards(cards, query).map(({ id }) => id)).toEqual(expected);
  });
});
