import type { CropWindow } from '@bindercraft/geometry';
import { centerRect } from '@bindercraft/geometry';
import type { FileBytes } from '@bindercraft/print';
import type { Messages } from '@i18n/types/messages';

import type { PageLayout } from '../types/reference';
import { createReferenceSheet, REFERENCE_PPI } from './createReferenceSheet';
import { drawPocketBox } from './drawPocketBox';
import { encodePng } from './encodePng';

export const createAssemblyPreview = (
  messages: Messages,
  layout: PageLayout,
  title: string,
) => {
  const sheet = createReferenceSheet(layout.sizeMm, title, messages.artwork.previewNote);
  layout.pockets
    .filter(({ status }) => status !== 'insert')
    .forEach((pocket) =>
      drawPocketBox(sheet, pocket, [
        messages.artwork.mapPocket(pocket.pocket),
        messages.artwork.mapStatuses[pocket.status],
      ]),
    );

  // Each master is drawn while it exists, so large masters are never kept together.
  const addInserts = (
    master: HTMLCanvasElement,
    windows: readonly CropWindow[],
  ): void => {
    windows.forEach(({ pixels, position, trim }) => {
      const target = layout.pockets.find(
        (pocket) =>
          pocket.position.row === position.row &&
          pocket.position.column === position.column,
      );
      if (!target) return;
      const { height, width, x, y } = sheet.toPixelRect(centerRect(trim, target.areaMm));
      sheet.context.drawImage(
        master,
        pixels.left,
        pixels.top,
        pixels.right - pixels.left,
        pixels.bottom - pixels.top,
        x,
        y,
        width,
        height,
      );
    });
  };

  const toPng = (): Promise<FileBytes> => {
    const { height, width } = sheet.canvas;
    const bounds = { left: 0, top: 0, right: width, bottom: height };
    return encodePng(sheet.canvas, bounds, REFERENCE_PPI);
  };

  return { addInserts, toPng };
};
