import { describe, expect, it } from 'vitest';

import type { MaskSettings } from '../types/mask';
import { getMaskedBounds } from './getMaskedBounds';
import { NO_MASK } from './maskOptions';

const artboard = { height: 100, width: 200 };
const source = { height: 100, width: 200 };
const measure = (mask: Partial<MaskSettings>) =>
  getMaskedBounds(source, artboard, { ...NO_MASK, scale: 100, x: 50, y: 50, ...mask });

describe('getMaskedBounds', () => {
  it('ignores mask settings without a mask', () => {
    const full = { height: 100, width: 200, x: 0, y: 0 };

    expect(measure({ maskX: 0, maskZoom: 300 })).toEqual({ box: full, image: full });
  });

  it('keeps shapes square in the center of the layer', () => {
    const box = { height: 100, width: 100, x: 50, y: 0 };

    expect(measure({ mask: 'circle' })).toEqual({
      box,
      image: { height: 100, width: 200, x: 0, y: 0 },
    });
    expect(measure({ mask: 'circle', maskX: 0 }).image.x).toBe(50);
    expect(measure({ mask: 'circle', maskX: 100 }).image.x).toBe(-50);
  });

  it('enlarges the image inside the same shape', () => {
    expect(measure({ mask: 'rounded', maskY: 100, maskZoom: 200 })).toEqual({
      box: { height: 100, width: 200, x: 0, y: 0 },
      image: { height: 200, width: 400, x: -100, y: -100 },
    });
  });
});
