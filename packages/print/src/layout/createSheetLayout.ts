import type { SizeMm } from '@bindercraft/geometry';

import type { SheetLayout } from '../types/print';

const PAGE_MARGIN = 10;
const HEADER_HEIGHT = 14;
const FOOTER_HEIGHT = 18;
const PANEL_GAP = 14;

const countThatFit = (available: number, size: number): number =>
  Math.floor((available + PANEL_GAP) / (size + PANEL_GAP));

export const createSheetLayout = (
  paper: SizeMm,
  trim: SizeMm,
  panelCount: number,
): SheetLayout => {
  if (!Number.isInteger(panelCount) || panelCount < 1) {
    throw new RangeError('A print needs at least one panel');
  }
  const columns = countThatFit(paper.width - PAGE_MARGIN * 2, trim.width);
  const rows = countThatFit(
    paper.height - PAGE_MARGIN * 2 - HEADER_HEIGHT - FOOTER_HEIGHT,
    trim.height,
  );
  if (columns < 1 || rows < 1) throw new RangeError('Insert does not fit on the paper');

  const perSheet = columns * rows;
  const gridWidth = columns * trim.width + (columns - 1) * PANEL_GAP;
  const left = (paper.width - gridWidth) / 2;

  return {
    paper,
    trim,
    sheetCount: Math.ceil(panelCount / perSheet),
    slots: Array.from({ length: panelCount }, (_, index) => {
      const positionOnSheet = index % perSheet;
      return {
        sheet: Math.floor(index / perSheet),
        x: left + (positionOnSheet % columns) * (trim.width + PANEL_GAP),
        y:
          PAGE_MARGIN +
          HEADER_HEIGHT +
          Math.floor(positionOnSheet / columns) * (trim.height + PANEL_GAP),
      };
    }),
  };
};
