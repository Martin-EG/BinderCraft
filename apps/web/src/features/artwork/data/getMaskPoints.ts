import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { MaskShape } from '../types/mask';

const CURVE_STEPS = 180;
const CORNER_SHARE = 0.12;
const STAR_INNER_RADIUS = 0.45;

const createPoints = (
  count: number,
  getPoint: (angle: number, index: number) => PointMm,
): PointMm[] =>
  Array.from({ length: count }, (_, index) =>
    getPoint((index / count) * 2 * Math.PI, index),
  );

const createPolygon = (
  count: number,
  getRadius: (index: number) => number = () => 1,
): PointMm[] =>
  createPoints(count, (angle, index) => ({
    x: 0.5 + (Math.sin(angle) * getRadius(index)) / 2,
    y: 0.5 - (Math.cos(angle) * getRadius(index)) / 2,
  }));

const stretchToEdges = (points: readonly PointMm[]): PointMm[] => {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
  return points.map(({ x, y }) => ({ x: (x - left) / width, y: (y - top) / height }));
};

const createHeart = (): PointMm[] =>
  createPoints(CURVE_STEPS, (angle) => ({
    x: 16 * Math.sin(angle) ** 3,
    y:
      5 * Math.cos(2 * angle) +
      2 * Math.cos(3 * angle) +
      Math.cos(4 * angle) -
      13 * Math.cos(angle),
  }));

const createRounded = ({ height, width }: SizeMm): PointMm[] => {
  const radius = Math.min(height, width) * CORNER_SHARE;
  return createPoints(CURVE_STEPS, (angle) => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return {
      x: (cos >= 0 ? width - radius : radius) / width + (cos * radius) / width,
      y: (sin >= 0 ? height - radius : radius) / height + (sin * radius) / height,
    };
  });
};

// Fractions of the box, shared by the editor and prints so that both cut alike.
export const getMaskPoints = (shape: MaskShape, box: SizeMm): readonly PointMm[] => {
  switch (shape) {
    case 'circle':
      return createPolygon(CURVE_STEPS);
    case 'diamond':
      return createPolygon(4);
    case 'heart':
      return stretchToEdges(createHeart());
    case 'hexagon':
      return createPolygon(6);
    case 'rounded':
      return createRounded(box);
    case 'star':
      return stretchToEdges(
        createPolygon(10, (index) => (index % 2 === 0 ? 1 : STAR_INNER_RADIUS)),
      );
    case 'none':
    case 'square':
      return [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ];
  }
};
