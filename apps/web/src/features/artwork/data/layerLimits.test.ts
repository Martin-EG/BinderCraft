import { expect, it } from 'vitest';

import {
  MAX_LAYER_NAME_LENGTH,
  MAX_LAYERS,
  MAX_TEXT_LENGTH,
  MAX_TOTAL_PIXELS,
} from './layerLimits';

it('stays within the database limits and allows the largest single image', () => {
  expect(MAX_LAYERS).toBe(8);
  expect(MAX_LAYER_NAME_LENGTH).toBe(120);
  expect(MAX_TEXT_LENGTH).toBe(200);
  expect(MAX_TOTAL_PIXELS).toBeGreaterThanOrEqual(60_000_000);
});
