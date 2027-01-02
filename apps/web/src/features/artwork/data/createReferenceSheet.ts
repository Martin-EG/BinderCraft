import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { mmToPixels } from '@bindercraft/geometry';

import type { ReferenceSheet } from '../types/reference';

export const REFERENCE_PPI = 150;
const HEADER_MM = 18;
const PADDING_MM = 6;
const TITLE_MM = 5;
const NOTE_MM = 3.5;

export const createReferenceSheet = (
  { height, width }: SizeMm,
  title: string,
  note: string,
): ReferenceSheet => {
  const toPixels = (mm: number): number => mmToPixels(mm, REFERENCE_PPI);
  const canvas = document.createElement('canvas');
  canvas.width = toPixels(width);
  canvas.height = toPixels(height + HEADER_MM);
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = 'black';
  const maxWidth = canvas.width - 2 * toPixels(PADDING_MM);
  context.font = `bold ${toPixels(TITLE_MM)}px sans-serif`;
  context.fillText(title, toPixels(PADDING_MM), toPixels(8), maxWidth);
  context.font = `${toPixels(NOTE_MM)}px sans-serif`;
  context.fillText(note, toPixels(PADDING_MM), toPixels(14), maxWidth);

  const toPixelRect = (area: RectMm): RectMm => ({
    x: toPixels(area.x),
    y: toPixels(area.y + HEADER_MM),
    width: toPixels(area.width),
    height: toPixels(area.height),
  });
  return { canvas, context, toPixelRect };
};
