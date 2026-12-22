import { describe, expect, it } from 'vitest';

import { getCropMarks } from './getCropMarks';

const rect = { x: 20, y: 30, width: 63.5, height: 88.9 };

describe('getCropMarks', () => {
  it('extends all four trim edges from both sides', () => {
    const marks = getCropMarks(rect);
    const horizontal = marks.filter(({ end, start }) => start.y === end.y);
    const vertical = marks.filter(({ end, start }) => start.x === end.x);

    expect(horizontal.map(({ start }) => start.y)).toEqual([30, 30, 118.9, 118.9]);
    expect(vertical.map(({ start }) => start.x)).toEqual([20, 20, 83.5, 83.5]);
  });

  it('never draws over the artwork', () => {
    getCropMarks(rect).forEach(({ end, start }) => {
      const isBesideArtwork =
        end.x < rect.x ||
        start.x > rect.x + rect.width ||
        end.y < rect.y ||
        start.y > rect.y + rect.height;
      expect(isBesideArtwork).toBe(true);
    });
  });
});
