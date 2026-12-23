import { expect, it } from 'vitest';

import { maskShapes, NO_MASK } from './maskOptions';

it('offers every shape once and starts without a mask', () => {
  expect(new Set(maskShapes).size).toBe(8);
  expect(maskShapes[0]).toBe(NO_MASK.mask);
});
