import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { lightColors } from '@bindercraft/shared/design';

import { readPixel } from '../testing/readPixel';
import { drawPage } from './drawPage';

describe('drawPage', () => {
  it('draws pockets at their physical positions', () => {
    const { geometry } = testTemplate;
    const canvas = drawPage(geometry, lightColors);
    const inPocket = [(geometry.margin.left + 10) * 4, (geometry.margin.top + 10) * 4];
    const inBinding = [40, 40];

    expect(readPixel(canvas, inPocket[0], inPocket[1])).toBe(lightColors.binder.pocket);
    expect(readPixel(canvas, inBinding[0], inBinding[1])).toBe(lightColors.binder.page);
  });
});
