import type { PointMm } from '@bindercraft/geometry';

export const rotatePoint = (
  { x, y }: PointMm,
  center: PointMm,
  degrees: number,
): PointMm => {
  const angle = (degrees * Math.PI) / 180;
  const offset = { x: x - center.x, y: y - center.y };
  return {
    x: center.x + offset.x * Math.cos(angle) - offset.y * Math.sin(angle),
    y: center.y + offset.x * Math.sin(angle) + offset.y * Math.cos(angle),
  };
};
