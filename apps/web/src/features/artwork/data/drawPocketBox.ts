import { mmToPixels } from '@bindercraft/geometry';

import type { MappedPocket, ReferenceSheet } from '../types/reference';
import { REFERENCE_PPI } from './createReferenceSheet';

const LINE_MM = 4.5;
const OUTLINE_MM = 0.4;
const DASH_MM = 2;

export const drawPocketBox = (
  { context, toPixelRect }: ReferenceSheet,
  { areaMm, status }: MappedPocket,
  lines: readonly string[],
): void => {
  const { height, width, x, y } = toPixelRect(areaMm);
  const dash = mmToPixels(DASH_MM, REFERENCE_PPI);
  const lineHeight = mmToPixels(LINE_MM, REFERENCE_PPI);

  context.save();
  if (status === 'reserved') {
    context.fillStyle = 'lightgray';
    context.fillRect(x, y, width, height);
  }
  context.strokeStyle = 'black';
  context.lineWidth = mmToPixels(OUTLINE_MM, REFERENCE_PPI);
  context.setLineDash(status === 'unused' ? [dash, dash] : []);
  context.strokeRect(x, y, width, height);
  context.fillStyle = 'black';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `${mmToPixels(LINE_MM - 1, REFERENCE_PPI)}px sans-serif`;
  const firstLine = y + (height - (lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) =>
    context.fillText(line, x + width / 2, firstLine + index * lineHeight, width),
  );
  context.restore();
};
