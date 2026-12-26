import { describe, expect, it } from 'vitest';

import { lightColors } from '@bindercraft/shared/design';

import { readPixel } from '../testing/readPixel';
import { drawCover } from './drawCover';

const area = { x: 20, y: 20, width: 70, height: 100 };
const cover = {
  color: 'gold',
  hinge: { x: 0, y: 0, width: 7, height: 140 },
  size: { width: 100, height: 140 },
  title: 'HHHH',
} as const;

const countTextPixels = (canvas: HTMLCanvasElement): number => {
  const { data } = canvas.getContext('2d')?.getImageData(80, 80, 280, 400) ?? {};
  const [red] = [parseInt(lightColors.coverText.gold.slice(1, 3), 16)];
  return [...(data ?? [])].filter((value, index) => index % 4 === 0 && value === red)
    .length;
};

describe('drawCover', () => {
  it('fills the cover and darkens the hinge', () => {
    const canvas = drawCover({ ...cover, titleArea: null }, lightColors);

    expect([canvas.width, canvas.height]).toEqual([400, 560]);
    expect(readPixel(canvas, 390, 550)).toBe(lightColors.cover.gold);
    expect(readPixel(canvas, 5, 5)).not.toBe(lightColors.cover.gold);
  });

  it('writes the title only when it has a place', () => {
    const plain = drawCover({ ...cover, titleArea: null }, lightColors);
    const titled = drawCover({ ...cover, titleArea: area }, lightColors);

    expect(countTextPixels(plain)).toBe(0);
    expect(countTextPixels(titled)).toBeGreaterThan(0);
  });
});
