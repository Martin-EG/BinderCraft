import { listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';
import type { SemanticColors } from '@bindercraft/shared/design';

import { createDrawing } from './createDrawing';
import { drawShine } from './drawShine';

const PIXELS_PER_MM = 4;
const SEAM_MM = 0.8;
const SEAM_OPACITY = 0.8;

// The sleeve adds light to the page, so unlit areas are clear film.
export const drawSleeve = (
  geometry: PocketGridGeometry,
  { binder }: SemanticColors,
): HTMLCanvasElement => {
  const { height, width } = getFaceSize(geometry);
  const { canvas, context } = createDrawing(
    width * PIXELS_PER_MM,
    height * PIXELS_PER_MM,
  );
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM);
  context.fillStyle = binder.unlit;
  context.fillRect(0, 0, width, height);

  listPocketPositions(geometry).forEach((position) => {
    const rect = getPocketRect(geometry, position);
    drawShine(context, rect, binder.gloss);
    context.globalAlpha = SEAM_OPACITY;
    context.lineWidth = SEAM_MM;
    context.strokeStyle = binder.gloss;
    context.strokeRect(rect.x, rect.y, rect.width, rect.height);
    context.globalAlpha = 1;
  });
  return canvas;
};
