import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { readPngSize } from '@bindercraft/print';

import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createSplitCanvas } from '../testing/createSplitCanvas';
import type { ExportFormat } from '../types/artwork';
import { createArtworkExport } from './createArtworkExport';
import { createArtworkPlan } from './createArtworkPlan';

const createExport = (format: ExportFormat) => {
  const plan = createArtworkPlan({
    face: artworkFace,
    gapMode: 'continuous',
    geometry: testTemplate.geometry,
    region: [
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 0 },
    ],
  });
  if (!plan) throw new Error('Expected a plan');
  return createArtworkExport({
    binder: artworkBinder,
    format,
    framing: { zoom: 1, focusX: 0.5, focusY: 0.5 },
    leafNumber: 1,
    plan,
    settings: { gapMode: 'continuous', paper: 'letter' },
    side: 'front',
    source: createSplitCanvas(150, 210, ['red', 'blue']),
  });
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

  it('bundles only printable inserts with their manifest', async () => {
    const file = await createExport('zip');
    const files = unzipSync(file.bytes);
    const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']));
    const inserts = Object.keys(files).filter((name) => name.startsWith('inserts/'));

    expect(Object.keys(files).toSorted()).toEqual([
      'inserts/leaf-01-front-row-1-column-1.png',
      'inserts/leaf-01-front-row-1-column-2.png',
      'manifest.json',
      'master.png',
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
      gapMode: 'continuous',
      paper: 'letter',
      panels: [{ pocket: 1 }, { pocket: 2 }],
    });
  });
});
