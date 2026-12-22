import { describe, expect, it } from 'vitest';

import { mmToPixels } from './mmToPixels';

describe('mmToPixels', () => {
  it.each([
    [63.5, 750],
    [88.9, 1050],
    [127, 1500],
    [0, 0],
  ])('converts %d mm to %d px at 300 PPI', (mm, pixels) => {
    expect(mmToPixels(mm, 300)).toBe(pixels);
  });

  it('rounds to whole pixels', () => {
    expect(mmToPixels(1, 300)).toBe(12);
  });
});
