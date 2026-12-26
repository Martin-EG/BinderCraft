import type { CoverColor } from '@bindercraft/domain';
import type { RectMm, SizeMm } from '@bindercraft/geometry';
import type { SemanticColors } from '@bindercraft/shared/design';
import { typography } from '@bindercraft/shared/design';

import { createDrawing } from './createDrawing';
import { COVER_LINE_HEIGHT, fitCoverTitle } from './fitCoverTitle';

interface CoverDrawing {
  readonly color: CoverColor;
  readonly hinge: RectMm;
  readonly size: SizeMm;
  readonly title: string;
  readonly titleArea: RectMm | null;
}

const PIXELS_PER_MM = 4;

export const drawCover = (
  { color, hinge, size, title, titleArea }: CoverDrawing,
  colors: SemanticColors,
): HTMLCanvasElement => {
  const { canvas, context } = createDrawing(
    size.width * PIXELS_PER_MM,
    size.height * PIXELS_PER_MM,
  );
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM);
  context.fillStyle = colors.cover[color];
  context.fillRect(0, 0, size.width, size.height);
  context.fillStyle = colors.shadow.strong;
  context.fillRect(hinge.x, hinge.y, hinge.width, hinge.height);
  if (!titleArea) return canvas;

  const { lines, size: textSize } = fitCoverTitle(title, titleArea);
  const lineHeight = textSize * COVER_LINE_HEIGHT;
  const centerX = titleArea.x + titleArea.width / 2;
  const firstY =
    titleArea.y + titleArea.height / 2 - ((lines.length - 1) * lineHeight) / 2;
  context.font = `${typography.weight.bold} ${textSize}px ${typography.family.display}`;
  context.fillStyle = colors.coverText[color];
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  lines.forEach((line, index) =>
    context.fillText(line, centerX, firstY + index * lineHeight, titleArea.width),
  );
  return canvas;
};
