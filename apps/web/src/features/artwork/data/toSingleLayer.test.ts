import { expect, it } from 'vitest';

import { getCoverRect } from '@bindercraft/geometry';
import { toArtworkFraming } from '@features/images/data/toArtworkFraming';

import { testDesign } from '../testing/designFixture';
import { getLayerBounds } from './getLayerBounds';
import { toSingleLayer } from './toSingleLayer';

it.each([
  { width: 300, height: 200 },
  { width: 3000, height: 200 },
  { width: 200, height: 3000 },
])('keeps the exact position of an image saved before layers: %j', (size) => {
  const artboard = { height: 88.9, width: 127 };
  const design = { ...testDesign, ...size };
  const layer = toSingleLayer(design, artboard);
  const bounds = getLayerBounds(size, artboard, layer);
  const original = getCoverRect(size, artboard, toArtworkFraming(design.framing));

  expect(bounds.x).toBeCloseTo(original.x, 8);
  expect(bounds.y).toBeCloseTo(original.y, 8);
  expect(bounds.width).toBeCloseTo(original.width, 8);
  expect(layer).toMatchObject({ ...size, assetId: 'asset', scale: 150 });
});
