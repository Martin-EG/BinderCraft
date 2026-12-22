import { expect, it } from 'vitest';

import { createTextLayer } from '../testing/createTextLayer';
import { drawText } from './drawText';

it('draws centered text at the requested width', () => {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 200;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Expected a canvas');
  context.translate(200, 100);
  drawText(context, createTextLayer({ content: 'HHHH' }), 300);

  const { data } = context.getImageData(0, 0, 400, 200);
  const columns = Array.from({ length: data.length / 4 }, (_, index) => index)
    .filter((index) => (data[index * 4 + 3] ?? 0) > 0)
    .map((index) => index % 400);
  const left = Math.min(...columns);
  const right = Math.max(...columns);

  expect(left).toBeGreaterThanOrEqual(50);
  expect(right).toBeLessThanOrEqual(350);
  expect(right - left).toBeGreaterThan(250);
  expect(Math.abs(left + right - 400)).toBeLessThan(12);
});
