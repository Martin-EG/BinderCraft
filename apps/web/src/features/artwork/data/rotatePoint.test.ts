import { expect, it } from 'vitest';

import { rotatePoint } from './rotatePoint';

it('turns a point clockwise around a center', () => {
  const { x, y } = rotatePoint({ x: 20, y: 10 }, { x: 10, y: 10 }, 90);

  expect(x).toBeCloseTo(10);
  expect(y).toBeCloseTo(20);
});
