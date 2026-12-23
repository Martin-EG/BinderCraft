import { expect, it } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';
import { createTestImage } from '@features/images/testing/createTestImage';

import { createEditedLayer } from '../testing/createEditedLayer';
import { getPositionRange } from './getPositionRange';

const createLayer = (
  { height, width }: { readonly height: number; readonly width: number },
  scale: number,
) => {
  const source = createSplitCanvas(width, height, ['red']) as unknown as ImageBitmap;
  return createEditedLayer({ image: { ...createTestImage(), source }, scale });
};

it('lets a layer reach the outside of every edge', () => {
  const artboard = { height: 100, width: 200 };

  expect(
    getPositionRange(createLayer({ height: 100, width: 100 }, 100), artboard),
  ).toEqual({
    x: { max: 150, min: -50 },
    y: { max: 200, min: -100 },
  });
});

it('limits the reach of extreme images to positions that can be saved', () => {
  const artboard = { height: 100, width: 100 };

  expect(
    getPositionRange(createLayer({ height: 1, width: 1000 }, 400), artboard).x,
  ).toEqual({
    max: 10_000,
    min: -9900,
  });
});
