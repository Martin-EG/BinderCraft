import { expect, it } from 'vitest';

import { normalizeCardNumber } from './normalizeCardNumber';

it.each([
  ['004', '4'],
  ['tg05', 'TG5'],
  ['100', '100'],
  ['0', '0'],
])('compares %s as %s', (number, expected) => {
  expect(normalizeCardNumber(number)).toBe(expected);
});
