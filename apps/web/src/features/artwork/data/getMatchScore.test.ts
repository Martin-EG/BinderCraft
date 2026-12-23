import { describe, expect, it } from 'vitest';

import type { GrayImage } from '../types/alignment';
import { getMatchScore } from './getMatchScore';

const create = (width: number, values: readonly number[]): GrayImage => ({
  height: values.length / width,
  pixels: Float32Array.from(values),
  width,
});
const patch = create(2, [0, 200, 100, 50]);

describe('getMatchScore', () => {
  it('recognizes the same shapes with another brightness', () => {
    const image = create(3, [9, 20, 120, 9, 70, 45]);

    expect(getMatchScore(patch, image, 1, 0)).toBeCloseTo(1);
    expect(getMatchScore(patch, image, 0, 0)).toBeLessThan(0.9);
  });

  it.each([
    [-1, 0],
    [0, -1],
    [2, 0],
    [0, 1],
  ])('has no match outside the image at %i, %i', (left, top) => {
    expect(getMatchScore(patch, create(3, [1, 2, 3, 4, 5, 6]), left, top)).toBe(-1);
  });

  it('has no match in a plain area', () => {
    const plain = create(2, [80, 80, 80, 80]);

    expect(getMatchScore(patch, plain, 0, 0)).toBe(-1);
    expect(getMatchScore(plain, patch, 0, 0)).toBe(-1);
  });
});
