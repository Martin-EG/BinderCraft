import type { FileBytes } from '@bindercraft/print';
import type { Messages } from '@i18n/types/messages';

import type { MappedPocket, PageLayout } from '../types/reference';
import { createReferenceSheet, REFERENCE_PPI } from './createReferenceSheet';
import { drawPocketBox } from './drawPocketBox';
import { encodePng } from './encodePng';

const getPocketLines = (
  messages: Messages,
  { pocket, position, status }: MappedPocket,
): readonly string[] => {
  const place =
    status === 'insert'
      ? [messages.artwork.mapPlace(position.row + 1, position.column + 1)]
      : [];
  return [
    messages.artwork.mapPocket(pocket),
    messages.artwork.mapStatuses[status],
    ...place,
  ];
};

export const renderPocketMap = (
  messages: Messages,
  layout: PageLayout,
  title: string,
): Promise<FileBytes> => {
  const sheet = createReferenceSheet(layout.sizeMm, title, messages.artwork.mapNote);
  layout.pockets.forEach((pocket) =>
    drawPocketBox(sheet, pocket, getPocketLines(messages, pocket)),
  );
  const { height, width } = sheet.canvas;
  const bounds = { left: 0, top: 0, right: width, bottom: height };
  return encodePng(sheet.canvas, bounds, REFERENCE_PPI);
};
