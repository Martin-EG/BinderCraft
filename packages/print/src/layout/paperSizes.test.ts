import { describe, expect, it } from 'vitest';

import { mmToPoints } from '@bindercraft/geometry';

import { paperSizes } from './paperSizes';

describe('paperSizes', () => {
  it('defines exact Letter and ISO A4 dimensions', () => {
    expect(mmToPoints(paperSizes.letter.width)).toBeCloseTo(612, 8);
    expect(mmToPoints(paperSizes.letter.height)).toBeCloseTo(792, 8);
    expect(paperSizes.a4).toEqual({ width: 210, height: 297 });
  });
});
