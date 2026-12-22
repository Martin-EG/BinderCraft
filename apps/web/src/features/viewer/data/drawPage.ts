import { getPocketNumber, listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';
import type { SemanticColors } from '@bindercraft/shared/design';
import { typography } from '@bindercraft/shared/design';

import { createDrawing } from './createDrawing';

const PIXELS_PER_MM = 4;
const CORNER_MM = 1.5;
const NUMBER_MM = 7;
const SEAM_MM = 0.5;

export const drawPage = (
  geometry: PocketGridGeometry,
  { binder }: SemanticColors,
): HTMLCanvasElement => {
  const { height, width } = getFaceSize(geometry);
  const { canvas, context } = createDrawing(
    width * PIXELS_PER_MM,
    height * PIXELS_PER_MM,
  );
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM);
  context.fillStyle = binder.page;
  context.fillRect(0, 0, width, height);
  context.font = `${typography.weight.medium} ${NUMBER_MM}px ${typography.family.body}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = SEAM_MM;
  context.strokeStyle = binder.pocketBorder;

  listPocketPositions(geometry).forEach((position) => {
    const rect = getPocketRect(geometry, position);
    context.beginPath();
    context.roundRect(rect.x, rect.y, rect.width, rect.height, CORNER_MM);
    context.fillStyle = binder.pocket;
    context.fill();
    context.stroke();
    context.fillStyle = binder.pocketNumber;
    context.fillText(
      String(getPocketNumber(geometry, position)),
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
    );
  });
  return canvas;
};
