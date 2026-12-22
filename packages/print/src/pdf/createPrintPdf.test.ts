import { decodePDFRawStream, PDFDocument, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';

import { createSheetLayout } from '../layout/createSheetLayout';
import { paperSizes } from '../layout/paperSizes';
import { createPngFixture } from '../testing/pngFixture';
import type { PaperKey } from '../types/print';
import { createPrintPdf } from './createPrintPdf';

const trim = { width: 63.5, height: 88.9 };
const labels = {
  title: 'Test print',
  instructions: 'Print at 100%.',
  calibration: '100 mm',
};
const POINTS_PER_MM = 72 / 25.4;

const createPanels = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    fileName: `${index}.png`,
    label: `Pocket ${index + 1}`,
    png: createPngFixture(),
  }));

const renderPdf = async (paperKey: PaperKey, count: number) => {
  const layout = createSheetLayout(paperSizes[paperKey], trim, count);
  const bytes = await createPrintPdf(createPanels(count), layout, labels);
  const document = await PDFDocument.load(bytes);
  const operations = document.context
    .enumerateIndirectObjects()
    .map(([, object]) => object)
    .filter((object) => object instanceof PDFRawStream)
    .map((stream) =>
      new TextDecoder('latin1').decode(decodePDFRawStream(stream).decode()),
    )
    .filter((content) => content.includes(' cm'));
  return { document, layout, operations };
};

const getMatrices = (content: string) =>
  [...content.matchAll(/^(.+) cm$/gm)].map(([, values = '']) =>
    values.split(' ').map(Number),
  );

const getLines = (content: string) =>
  [...content.matchAll(/^(\S+) (\S+) m\n(\S+) (\S+) l$/gm)].map(([, ...values]) =>
    values.map(Number),
  );

describe('createPrintPdf', () => {
  it.each([
    ['a4', 595.2756, 841.8898],
    ['letter', 612, 792],
  ] as const)('uses exact %s media and trim points', async (paperKey, width, height) => {
    const { document, layout, operations } = await renderPdf(paperKey, 1);
    const [page] = document.getPages();
    const matrices = getMatrices(operations[0] ?? '');
    const scale = matrices.find(([horizontal = 0]) => horizontal > 100);
    const slot = layout.slots[0];

    expect(page?.getWidth()).toBeCloseTo(width, 3);
    expect(page?.getHeight()).toBeCloseTo(height, 3);
    expect(scale?.[0]).toBeCloseTo(180, 6);
    expect(scale?.[3]).toBeCloseTo(252, 6);
    expect(matrices[0]?.[4]).toBeCloseTo((slot?.x ?? 0) * POINTS_PER_MM, 6);
    expect(matrices[0]?.[5]).toBeCloseTo(
      height - ((slot?.y ?? 0) + trim.height) * POINTS_PER_MM,
      3,
    );
  });

  it('draws a 100 mm calibration line and eight crop marks', async () => {
    const { operations } = await renderPdf('a4', 1);
    const lines = getLines(operations[0] ?? '');
    const lengths = lines.map(([startX = 0, startY = 0, endX = 0, endY = 0]) =>
      Math.hypot(endX - startX, endY - startY),
    );

    expect(Math.max(...lengths)).toBeCloseTo(100 * POINTS_PER_MM, 6);
    expect(
      lengths.filter((length) => Math.abs(length - 3.5 * POINTS_PER_MM) < 1e-6),
    ).toHaveLength(8);
  });

  it('adds sheets and disables viewer scaling', async () => {
    const { document } = await renderPdf('letter', 9);

    expect(document.getPageCount()).toBe(3);
    expect(document.getTitle()).toBe('Test print');
    expect(String(document.catalog.getViewerPreferences()?.getPrintScaling())).toBe(
      'None',
    );
  });

  it('rejects inconsistent layouts', async () => {
    const layout = createSheetLayout(paperSizes.a4, trim, 1);

    await expect(createPrintPdf(createPanels(2), layout, labels)).rejects.toThrow(
      'does not match',
    );
    await expect(
      createPrintPdf(createPanels(1), { ...layout, sheetCount: 0 }, labels),
    ).rejects.toThrow('missing sheet');
  });
});
