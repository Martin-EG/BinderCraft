import { expect, it } from 'vitest';

import { toMegabytes } from './toMegabytes';

it.each([
  [0, 0],
  [1, 1],
  [34_200_000, 35],
  [250_000_000, 250],
])('shows %i bytes as %i MB', (bytes, megabytes) => {
  expect(toMegabytes(bytes)).toBe(megabytes);
});
