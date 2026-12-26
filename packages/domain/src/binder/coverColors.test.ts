import { expect, it } from 'vitest';

import { coverColors } from './coverColors';

it('offers each cover color once', () => {
  expect(new Set(coverColors).size).toBe(10);
  expect(coverColors).toHaveLength(10);
});
