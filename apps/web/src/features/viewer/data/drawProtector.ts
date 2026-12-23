import type { SizeMm } from '@bindercraft/geometry';
import type { SemanticColors } from '@bindercraft/shared/design';

import { createDrawing } from './createDrawing';

const PIXELS_PER_MM = 4;
const RIM_MM = 3.5;
const RIM_OPACITY = 0.3;
const EDGE_MM = 0.7;
const EDGE_OPACITY = 0.75;

// Protectors are welded on three sides and open at the top.
export const drawProtector = (
  { height, width }: SizeMm,
  { binder }: SemanticColors,
): HTMLCanvasElement => {
  const { canvas, context } = createDrawing(
    width * PIXELS_PER_MM,
    height * PIXELS_PER_MM,
  );
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM);
  context.strokeStyle = binder.gloss;
  const strokeWeld = (lineWidth: number, opacity: number, inset: number) => {
    context.globalAlpha = opacity;
    context.lineWidth = lineWidth;
    context.beginPath();
    context.moveTo(inset, 0);
    context.lineTo(inset, height - inset);
    context.lineTo(width - inset, height - inset);
    context.lineTo(width - inset, 0);
    context.stroke();
  };
  strokeWeld(RIM_MM, RIM_OPACITY, RIM_MM / 2);
  strokeWeld(EDGE_MM, EDGE_OPACITY, EDGE_MM / 2);
  strokeWeld(EDGE_MM, EDGE_OPACITY, RIM_MM);
  return canvas;
};
