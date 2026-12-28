import { expect, it } from 'vitest';

import { getNextZoom, WHOLE_PAGE } from './stageZoom';

it.each([
  [100, 1, 150],
  [170, 1, 200],
  [400, 1, 400],
  [400, -1, 300],
  [170, -1, 150],
  [100, -1, 100],
] as const)('changes %i by step %i to %i', (zoom, step, next) => {
  expect(getNextZoom(zoom, step)).toBe(next);
});

it('starts with the whole page', () => {
  expect(WHOLE_PAGE).toEqual({ center: { x: 0.5, y: 0.5 }, zoom: 100 });
});
