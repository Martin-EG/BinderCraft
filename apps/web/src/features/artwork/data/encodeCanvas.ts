import type { FileBytes } from '@bindercraft/print';

import { encodePng } from './encodePng';

export const encodeCanvas = (
  canvas: HTMLCanvasElement,
  ppi: number,
): Promise<FileBytes> => {
  const { height, width } = canvas;
  return encodePng(canvas, { left: 0, top: 0, right: width, bottom: height }, ppi);
};
