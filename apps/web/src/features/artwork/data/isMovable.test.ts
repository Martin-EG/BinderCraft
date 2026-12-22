import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { isMovable } from './isMovable';

it('allows visible unlocked images and text', () => {
  expect(isMovable(createEditedLayer())).toBe(true);
  expect(isMovable(createTextLayer())).toBe(true);
  expect(isMovable(createTextLayer({ isLocked: true }))).toBe(false);
  expect(isMovable(createTextLayer({ isVisible: false }))).toBe(false);
  expect(isMovable(createFillLayer())).toBe(false);
});
