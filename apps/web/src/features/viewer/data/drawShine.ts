import type { RectMm } from '@bindercraft/geometry';

const SLANT = 0.35;
const BANDS = [
  { opacity: 0.5, start: 0.16, width: 0.2 },
  { opacity: 0.3, start: 0.42, width: 0.07 },
];

export const drawShine = (
  context: CanvasRenderingContext2D,
  { height, width, x, y }: RectMm,
  color: string,
): void => {
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.fillStyle = color;
  BANDS.forEach(({ opacity, start, width: bandWidth }) => {
    const top = x + width * (start + SLANT);
    const bottom = x + width * (start - SLANT);
    context.globalAlpha = opacity;
    context.beginPath();
    context.moveTo(top, y);
    context.lineTo(top + width * bandWidth, y);
    context.lineTo(bottom + width * bandWidth, y + height);
    context.lineTo(bottom, y + height);
    context.fill();
  });
  context.restore();
};
