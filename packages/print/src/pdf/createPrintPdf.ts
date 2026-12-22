import type { PDFFont, PDFPage } from 'pdf-lib';
import { PDFDocument, PrintScaling, rgb, StandardFonts } from 'pdf-lib';

import { mmToPoints } from '@bindercraft/geometry';

import type { FileBytes, PrintLabels, PrintPanel, SheetLayout } from '../types/print';
import { getCropMarks } from './getCropMarks';

const CALIBRATION_LENGTH = 100;
const PAGE_MARGIN = 10;
const LABEL_OFFSET = 7.5;
const TITLE_SIZE = 10;
const TEXT_SIZE = 7;
const MARK_THICKNESS = 0.25;
const ink = rgb(0, 0, 0);

const createSheetTools = (page: PDFPage, font: PDFFont, pageHeight: number) => {
  const toPoint = (x: number, y: number) => ({
    x: mmToPoints(x),
    y: mmToPoints(pageHeight - y),
  });
  return {
    drawLine: (start: { x: number; y: number }, end: { x: number; y: number }) =>
      page.drawLine({
        start: toPoint(start.x, start.y),
        end: toPoint(end.x, end.y),
        thickness: MARK_THICKNESS,
        color: ink,
      }),
    drawText: (text: string, x: number, y: number, size = TEXT_SIZE) =>
      page.drawText(text, { ...toPoint(x, y), font, size, color: ink }),
    toPoint,
  };
};

export const createPrintPdf = async (
  panels: readonly PrintPanel[],
  layout: SheetLayout,
  labels: PrintLabels,
): Promise<FileBytes> => {
  if (panels.length !== layout.slots.length) {
    throw new Error('Print layout does not match its panels');
  }
  const { paper, sheetCount, slots, trim } = layout;
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  document.setTitle(labels.title);
  document.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);

  const sheets = Array.from({ length: sheetCount }, (_, index) => {
    const page = document.addPage([mmToPoints(paper.width), mmToPoints(paper.height)]);
    const tools = createSheetTools(page, font, paper.height);
    const calibrationY = paper.height - PAGE_MARGIN - 2;
    const calibrationEnd = PAGE_MARGIN + CALIBRATION_LENGTH;
    tools.drawText(
      `${labels.title} (${index + 1}/${sheetCount})`,
      PAGE_MARGIN,
      PAGE_MARGIN + 4,
      TITLE_SIZE,
    );
    tools.drawText(labels.instructions, PAGE_MARGIN, PAGE_MARGIN + 8);
    tools.drawText(labels.calibration, PAGE_MARGIN, calibrationY - 4);
    tools.drawLine(
      { x: PAGE_MARGIN, y: calibrationY },
      { x: calibrationEnd, y: calibrationY },
    );
    [PAGE_MARGIN, calibrationEnd].forEach((x) =>
      tools.drawLine({ x, y: calibrationY - 2 }, { x, y: calibrationY + 2 }),
    );
    return { page, ...tools };
  });

  for (const [index, panel] of panels.entries()) {
    const slot = slots[index];
    const sheet = slot && sheets[slot.sheet];
    if (!sheet) throw new Error('Print layout refers to a missing sheet');
    const { x, y } = slot;
    const image = await document.embedPng(panel.png);
    sheet.page.drawImage(image, {
      ...sheet.toPoint(x, y + trim.height),
      width: mmToPoints(trim.width),
      height: mmToPoints(trim.height),
    });
    getCropMarks({ x, y, ...trim }).forEach(({ end, start }) =>
      sheet.drawLine(start, end),
    );
    sheet.drawText(panel.label, x + 2, y + trim.height + LABEL_OFFSET);
  }

  return new Uint8Array(await document.save());
};
