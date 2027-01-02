import { describe, expect, it } from 'vitest';

import { createCropPlan } from '@bindercraft/geometry';

import { createSheetLayout } from '../layout/createSheetLayout';
import { paperSizes } from '../layout/paperSizes';
import { standardInsertProfile } from '../profiles/standardInsertProfile';
import { createPrintManifest } from './createPrintManifest';

const { ppi, trim } = standardInsertProfile;

describe('createPrintManifest', () => {
  it('identifies versions, slots and exact crops', () => {
    const { masterPixels, windows } = createCropPlan({
      region: [
        { row: 0, column: 0 },
        { row: 0, column: 1 },
      ],
      reserved: [{ row: 0, column: 0 }],
      trim,
      pitch: { x: trim.width, y: trim.height },
      ppi,
    });
    const manifest = createPrintManifest({
      template: { key: 'standard-9', version: 1 },
      profile: standardInsertProfile,
      paper: 'a4',
      artworks: [{ gapMode: 'continuous', masterFile: 'master.png', masterPixels }],
      layout: createSheetLayout(paperSizes.a4, trim, windows.length),
      panels: windows.map((window) => ({
        artwork: 1,
        fileName: 'panel.png',
        pocket: 2,
        window,
      })),
      references: {
        pocketMapFile: 'map.png',
        pockets: [
          {
            fileName: null,
            pocket: 1,
            position: { row: 0, column: 0 },
            status: 'reserved',
          },
        ],
        previewFile: 'preview.png',
      },
    });

    expect(manifest).toMatchObject({
      template: { key: 'standard-9', version: 1 },
      profile: { key: 'standard-insert', version: 1, verificationStatus: 'unverified' },
      artworks: [{ masterPixels: { width: 1500, height: 1050 } }],
      sheetCount: 1,
    });
    expect(manifest.pocketMap).toEqual({
      file: 'map.png',
      pockets: [{ pocket: 1, row: 1, column: 1, status: 'reserved', fileName: null }],
    });
    expect(manifest.assemblyPreview).toEqual({
      file: 'preview.png',
      referenceOnly: true,
    });
    expect(manifest.panels).toEqual([
      {
        artwork: 1,
        fileName: 'panel.png',
        pocket: 2,
        row: 1,
        column: 2,
        sheet: 1,
        trim,
        masterCrop: { left: 750, top: 0, right: 1500, bottom: 1050 },
      },
    ]);
  });
});
