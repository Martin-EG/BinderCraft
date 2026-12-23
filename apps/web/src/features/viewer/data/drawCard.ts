import type { SemanticColors } from '@bindercraft/shared/design';
import { typography } from '@bindercraft/shared/design';
import { cardSize } from '@features/cards/data/cardSize';

import { createDrawing } from './createDrawing';
import { wrapText } from './wrapText';

const PIXELS_PER_MM = 5;
const MARGIN_MM = 4;
const TEXT_MM = 7;
const LINE_MM = 8.5;
const MAX_LINES = 3;

export const drawCard = (
  name: string,
  tone: keyof SemanticColors['card'],
  colors: SemanticColors,
): HTMLCanvasElement => {
  const { height, width } = cardSize;
  const contentWidth = width - MARGIN_MM * 2;
  const { canvas, context } = createDrawing(
    width * PIXELS_PER_MM,
    height * PIXELS_PER_MM,
  );
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM);
  context.fillStyle = colors.card[tone];
  context.fillRect(0, 0, width, height);
  context.font = `${typography.weight.bold} ${TEXT_MM}px ${typography.family.body}`;
  context.fillStyle = colors.binder.cardText;
  context.textBaseline = 'top';

  const lines = wrapText(
    name,
    (line) => context.measureText(line).width <= contentWidth,
  ).slice(0, MAX_LINES);
  lines.forEach((line, index) =>
    context.fillText(line, MARGIN_MM, MARGIN_MM + index * LINE_MM, contentWidth),
  );
  context.fillStyle = colors.shadow.soft;
  context.fillRect(
    MARGIN_MM,
    MARGIN_MM + lines.length * LINE_MM,
    contentWidth,
    (contentWidth * 3) / 4,
  );
  return canvas;
};
