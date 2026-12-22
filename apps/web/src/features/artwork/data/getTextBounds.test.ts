import { describe, expect, it } from 'vitest';

import { createTextLayer } from '../testing/createTextLayer';
import { getTextBounds } from './getTextBounds';

const artboard = { height: 100, width: 300 };

describe('getTextBounds', () => {
  it('sizes letters from the shorter side and keeps the center', () => {
    const bounds = getTextBounds(createTextLayer({ x: 25, y: 80 }), artboard);

    expect(bounds.height).toBeCloseTo(24);
    expect(bounds.x + bounds.width / 2).toBeCloseTo(75);
    expect(bounds.y + bounds.height / 2).toBeCloseTo(80);
  });

  it('keeps the letter size when the text grows', () => {
    const short = getTextBounds(createTextLayer(), artboard);
    const long = getTextBounds(createTextLayer({ content: 'HelloHello' }), artboard);
    const large = getTextBounds(createTextLayer({ scale: 200 }), artboard);

    expect(long.height).toBe(short.height);
    expect(long.width).toBeGreaterThan(short.width);
    expect(large.width).toBeCloseTo(short.width * 2);
  });
});
