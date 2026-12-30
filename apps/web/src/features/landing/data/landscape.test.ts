import { expect, it } from 'vitest';

import { HALF_WIDTH, PAGE } from './binderPage';
import { HORIZON, reflections, stars, SUN } from './landscape';

it('keeps the sky and its reflections on their side of the horizon', () => {
  expect(SUN.y).toBeLessThan(HORIZON);
  expect(stars.every(([, y]) => y < HORIZON)).toBe(true);
  expect(reflections.every(([, y]) => y > HORIZON && y < PAGE.height)).toBe(true);
});

it('puts stars on both pages', () => {
  expect(stars.some(([x]) => x < HALF_WIDTH)).toBe(true);
  expect(stars.some(([x]) => x > HALF_WIDTH)).toBe(true);
});
