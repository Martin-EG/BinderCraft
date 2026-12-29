import { expect, it } from 'vitest';

import { matchesSet } from './matchesSet';

const set = { id: 'hgssp', name: 'HGSS Black Star Promos (Edición)' };

it.each([
  ['promo', true],
  ['HGSS', true],
  ['hgssp', true],
  ['edicion', true],
  ['romos', false],
  ['suicune', false],
])('compares %s with the start of the words of a set', (word, expected) => {
  expect(matchesSet(word, set)).toBe(expected);
});
