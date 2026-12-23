import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getPocketRect } from '@bindercraft/geometry';
import { lightColors } from '@bindercraft/shared/design';

import { readPixel } from '../testing/readPixel';
import { drawSleeve } from './drawSleeve';

describe('drawSleeve', () => {
  it('lights seams and shine but keeps the margin clear', () => {
    const { geometry } = testTemplate;
    const canvas = drawSleeve(geometry, lightColors);
    const { height, width, x, y } = getPocketRect(geometry, { row: 0, column: 0 });
    const read = (left: number, top: number) => readPixel(canvas, left * 4, top * 4);

    expect(read(4, 4)).toBe(lightColors.binder.unlit);
    expect(read(x, y + height / 2)).not.toBe(lightColors.binder.unlit);
    expect(read(x + width * 0.6, y + 2)).not.toBe(lightColors.binder.unlit);
  });
});
