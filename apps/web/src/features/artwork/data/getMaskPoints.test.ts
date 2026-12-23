import { describe, expect, it } from 'vitest';

import { getMaskPoints } from './getMaskPoints';
import { maskShapes } from './maskOptions';

const box = { height: 100, width: 200 };
const getArea = (points: ReturnType<typeof getMaskPoints>) =>
  Math.abs(
    points.reduce((total, { x, y }, index) => {
      const next = points[(index + 1) % points.length] ?? { x: 0, y: 0 };
      return total + x * next.y - next.x * y;
    }, 0),
  ) / 2;

describe('getMaskPoints', () => {
  it.each(maskShapes)(
    'keeps %s inside its box and reaches the top and bottom',
    (shape) => {
      const points = getMaskPoints(shape, box);
      const values = points.flatMap(({ x, y }) => [x, y]);

      expect(Math.min(...values)).toBeGreaterThan(-1e-9);
      expect(Math.max(...values)).toBeLessThan(1 + 1e-9);
      expect(Math.min(...points.map(({ y }) => y))).toBeCloseTo(0);
      expect(Math.max(...points.map(({ y }) => y))).toBeCloseTo(1);
    },
  );

  it.each([
    ['none', 1],
    ['square', 1],
    ['circle', Math.PI / 4],
    ['diamond', 0.5],
    ['hexagon', 0.6495],
    // Four corners of 12 mm are cut from an area of 20000 mm².
    ['rounded', 1 - ((4 - Math.PI) * 144) / 20_000],
  ] as const)('covers the expected area of %s', (shape, area) => {
    expect(getArea(getMaskPoints(shape, box))).toBeCloseTo(area, 3);
  });

  it('points a star up and a heart down', () => {
    const [starTop] = getMaskPoints('star', box);
    const heart = getMaskPoints('heart', box);

    expect(starTop?.x).toBeCloseTo(0.5);
    expect(starTop?.y).toBeCloseTo(0);
    expect(heart.find(({ y }) => y > 0.999)?.x).toBeCloseTo(0.5);
  });
});
