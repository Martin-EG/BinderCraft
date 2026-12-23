import { describe, expect, it } from 'vitest';

import { lightColors } from '@bindercraft/shared/design';

import { drawProtector } from './drawProtector';

describe('drawProtector', () => {
  it('draws a rim on three sides around a clear window', () => {
    const canvas = drawProtector({ width: 76, height: 102 }, lightColors);
    const getOpacity = (x: number, y: number) =>
      canvas.getContext('2d')?.getImageData(x * 4, y * 4, 1, 1).data[3];

    expect(getOpacity(1, 50)).toBeGreaterThan(0);
    expect(getOpacity(75, 50)).toBeGreaterThan(0);
    expect(getOpacity(38, 100)).toBeGreaterThan(0);
    expect(getOpacity(38, 1)).toBe(0);
    expect(getOpacity(38, 50)).toBe(0);
  });
});
