import { expect, it } from 'vitest';

import { measureTextWidth } from './measureTextWidth';

it('measures text in its font', () => {
  const width = measureTextWidth('Binder', '400 100px sans-serif');

  expect(measureTextWidth('', '400 100px sans-serif')).toBe(0);
  expect(width).toBeGreaterThan(100);
  expect(measureTextWidth('Binder', '400 50px sans-serif')).toBeLessThan(width);
});
