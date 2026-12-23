import { expect, it } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { readGrayImage } from './readGrayImage';

it('reads the brightness of one area at another size', () => {
  const canvas = createSplitCanvas(40, 10, ['black', 'white', 'red', 'black']);
  const area = { height: 10, left: 10, top: 0, width: 20 };
  const image = readGrayImage(canvas, area, { height: 2.2, width: 20 });

  expect(image).toMatchObject({ height: 2, width: 20 });
  expect(image.pixels).toHaveLength(40);
  expect(image.pixels[5]).toBeCloseTo(255, 0);
  expect(image.pixels[15]).toBeCloseTo(76, 0);
});

it('reads transparent parts as white', () => {
  const canvas = createSplitCanvas(10, 10, ['transparent']);
  const area = { height: 10, left: 0, top: 0, width: 10 };

  expect(readGrayImage(canvas, area, area).pixels[0]).toBeCloseTo(255, 0);
});
