import { describe, expect, it } from 'vitest';

import { COVER_LINE_HEIGHT, fitCoverTitle } from './fitCoverTitle';

const area = { width: 160, height: 40 };

describe('fitCoverTitle', () => {
  it('uses the largest size for a short title', () => {
    const { lines, size } = fitCoverTitle(' Foxes ', area);

    expect(lines).toEqual(['Foxes']);
    expect(size).toBeCloseTo(27.2, 6);
  });

  it.each([
    ['many words', 'My favorite illustrations from every set of the last decade'],
    ['one long word', 'W'.repeat(60)],
    ['full-width characters', 'ポケモンカード'.repeat(8)],
  ])('shrinks %s to stay inside', (_, title) => {
    const { lines, size } = fitCoverTitle(title, area);
    const longest = Math.max(...lines.map((line) => line.length));

    expect(lines.length * size * COVER_LINE_HEIGHT).toBeLessThanOrEqual(area.height);
    expect(longest * size * 0.58).toBeLessThanOrEqual(area.width);
    expect(size).toBeGreaterThan(0);
  });
});
