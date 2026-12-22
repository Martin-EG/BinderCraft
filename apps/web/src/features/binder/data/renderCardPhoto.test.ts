import { describe, expect, it, vi } from 'vitest';

import { createSplitCanvas } from '@features/artwork/testing/createSplitCanvas';

import { renderCardPhoto } from './renderCardPhoto';

const source = createSplitCanvas(300, 100, [
  'rgb(255, 0, 0)',
  'rgb(0, 255, 0)',
  'rgb(0, 0, 255)',
]) as unknown as ImageBitmap;

const readCenter = (horizontal: number) => {
  const canvas = renderCardPhoto(source, { zoom: 100, horizontal, vertical: 50 });
  const { data } = canvas.getContext('2d')?.getImageData(441, 616, 1, 1) ?? {};
  return [...(data ?? [])].slice(0, 3);
};

describe('renderCardPhoto', () => {
  it('keeps the card proportions', () => {
    const { height, width } = renderCardPhoto(source, {
      zoom: 200,
      horizontal: 50,
      vertical: 50,
    });

    expect(width / height).toBeCloseTo(63 / 88, 4);
  });

  it('crops the chosen part', () => {
    expect(readCenter(0)).toEqual([255, 0, 0]);
    expect(readCenter(50)).toEqual([0, 255, 0]);
    expect(readCenter(100)).toEqual([0, 0, 255]);
  });

  it('fails without a canvas', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValueOnce(null);

    expect(() => readCenter(0)).toThrow('unavailable');
  });
});
