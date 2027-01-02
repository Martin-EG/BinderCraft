import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';

import type { PaperKey } from '@bindercraft/print';
import { readPngSize } from '@bindercraft/print';
import { en } from '@i18n/en';
import { es } from '@i18n/es';

import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createPrintDesign } from '../testing/createPrintDesign';
import type { ExportFormat } from '../types/artwork';
import type { PrintDesign } from '../types/print';
import { createArtworkExport } from './createArtworkExport';

const wide = createPrintDesign({
  region: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
    { row: 1, column: 0 },
  ],
});

const createExport = (
  format: ExportFormat,
  designs: readonly PrintDesign[] = [wide],
  messages = en,
  paper: PaperKey = 'letter',
) =>
  createArtworkExport(messages, {
    binder: artworkBinder,
    designs,
    face: artworkFace,
    format,
    leafNumber: 1,
    paper,
  });

const readZip = (bytes: Uint8Array) => {
  const files = unzipSync(bytes);
  const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']));
  return { files, manifest };
};

describe('createArtworkExport', () => {
  it('creates a printable PDF', async () => {
    const file = await createExport('pdf');

    expect(file).toMatchObject({
      name: 'bindercraft-leaf-1-front.pdf',
      mimeType: 'application/pdf',
    });
    expect((await PDFDocument.load(file.bytes)).getPageCount()).toBe(1);
  });

  it('writes the page in the chosen language', async () => {
    const { bytes } = await createExport('pdf', [wide], es);

    expect((await PDFDocument.load(bytes)).getTitle()).toBe(es.artwork.pdfTitle);
  });

  it('bundles only printable inserts with their manifest', async () => {
    const { files, manifest } = readZip((await createExport('zip')).bytes);
    const inserts = Object.keys(files).filter((name) => name.startsWith('inserts/'));

    expect(Object.keys(files).toSorted()).toEqual([
      'assembly-preview-reference.png',
      'inserts/leaf-01-front-row-1-column-1.png',
      'inserts/leaf-01-front-row-1-column-2.png',
      'manifest.json',
      'master.png',
      'pocket-map.png',
      'print.pdf',
    ]);
    inserts.forEach((name) =>
      expect(readPngSize(files[name] ?? new Uint8Array())).toEqual({
        width: 750,
        height: 1050,
      }),
    );
    expect(manifest).toMatchObject({
      template: { key: 'compact-4', version: 1 },
      artworks: [{ gapMode: 'continuous', masterFile: 'master.png' }],
      paper: 'letter',
      panels: [{ pocket: 1 }, { pocket: 2 }],
    });
  });

  it.each(['a4', 'letter'] as const)(
    'adds a numbered pocket map and a reference preview on %s',
    async (paper) => {
      const file = await createExport('zip', [wide], en, paper);
      const { files, manifest } = readZip(file.bytes);

      // The face is 164 x 198 mm plus an 18 mm header, at 150 PPI.
      ['pocket-map.png', 'assembly-preview-reference.png'].forEach((name) =>
        expect(readPngSize(files[name] ?? new Uint8Array())).toEqual({
          width: 969,
          height: 1276,
        }),
      );
      expect(manifest).toMatchObject({
        paper,
        assemblyPreview: {
          file: 'assembly-preview-reference.png',
          referenceOnly: true,
        },
      });
      expect(manifest.pocketMap).toEqual({
        file: 'pocket-map.png',
        pockets: [
          {
            pocket: 1,
            row: 1,
            column: 1,
            status: 'insert',
            fileName: 'leaf-01-front-row-1-column-1.png',
          },
          {
            pocket: 2,
            row: 1,
            column: 2,
            status: 'insert',
            fileName: 'leaf-01-front-row-1-column-2.png',
          },
          { pocket: 3, row: 2, column: 1, status: 'reserved', fileName: null },
          { pocket: 4, row: 2, column: 2, status: 'unused', fileName: null },
        ],
      });
    },
  );

  it('shares sheets between artworks in pocket order', async () => {
    const last = createPrintDesign({ region: [{ row: 1, column: 1 }] });
    const first = createPrintDesign({
      gapMode: 'compensated',
      region: [{ row: 0, column: 0 }],
    });
    const file = await createExport('zip', [last, first]);
    const { files, manifest } = readZip(file.bytes);

    expect(file.name).toBe('bindercraft-leaf-1-front-page.zip');
    expect(Object.keys(files)).toEqual(
      expect.arrayContaining(['master-1.png', 'master-2.png']),
    );
    expect(manifest).toMatchObject({
      sheetCount: 1,
      artworks: [{ gapMode: 'continuous' }, { gapMode: 'compensated' }],
      panels: [
        { artwork: 2, pocket: 1 },
        { artwork: 1, pocket: 4 },
      ],
    });
  });
});
