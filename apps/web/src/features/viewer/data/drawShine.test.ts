import { describe, expect, it } from 'vitest';

import { readPixel } from '../testing/readPixel';
import { createDrawing } from './createDrawing';
import { drawShine } from './drawShine';

describe('drawShine', () => {
  it('brightens a slanted band inside its area only', () => {
    const { canvas, context } = createDrawing(200, 100);
    context.fillRect(0, 0, 200, 100);
    drawShine(context, { x: 0, y: 0, width: 100, height: 100 }, 'white');

    expect(readPixel(canvas, 60, 1)).not.toBe('#000000');
    expect(readPixel(canvas, 5, 1)).toBe('#000000');
    expect(readPixel(canvas, 150, 1)).toBe('#000000');
  });
});
