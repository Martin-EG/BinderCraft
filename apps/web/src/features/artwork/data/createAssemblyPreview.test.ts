import { describe, expect, it, vi } from 'vitest';

import { createCropPlan } from '@bindercraft/geometry';
import { readPngSize } from '@bindercraft/print';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';
import { en } from '@i18n/en';

import { createPocket } from '../testing/createPocket';
import { createAssemblyPreview } from './createAssemblyPreview';

const trim = { width: 63.5, height: 88.9 };
const { windows } = createCropPlan({
  region: [
    { row: 0, column: 0 },
    { row: 1, column: 1 },
  ],
  reserved: [],
  trim,
  pitch: { x: 70, y: 95 },
  ppi: 300,
});

describe('createAssemblyPreview', () => {
  it('places each insert in its mapped pocket only', async () => {
    const context = document.createElement('canvas').getContext('2d');
    const drawImage = vi.spyOn(Object.getPrototypeOf(context), 'drawImage');
    const preview = createAssemblyPreview(
      en,
      {
        sizeMm: { width: 66, height: 91 },
        pockets: [createPocket({ status: 'insert' })],
      },
      'Preview',
    );
    const master = createSplitCanvas(1600, 2200, ['red']);
    preview.addInserts(master, windows);

    // A 63.5 x 88.9 mm trim centered in the pocket, below the 18 mm header.
    expect(drawImage).toHaveBeenCalledExactlyOnceWith(
      master,
      0,
      0,
      750,
      1050,
      7,
      112,
      375,
      525,
    );
    drawImage.mockRestore();
    expect(readPngSize(await preview.toPng())).toEqual({ width: 390, height: 644 });
  });

  it('marks the sheet as reference and labels pockets without an insert', () => {
    const context = document.createElement('canvas').getContext('2d');
    const fillText = vi.spyOn(Object.getPrototypeOf(context), 'fillText');
    createAssemblyPreview(
      en,
      {
        sizeMm: { width: 198, height: 91 },
        pockets: [
          createPocket({ status: 'insert' }),
          createPocket({ pocket: 2, status: 'reserved' }),
          createPocket({ pocket: 3, status: 'unused' }),
        ],
      },
      'Preview',
    );

    expect(fillText.mock.calls.map(([line]) => line)).toEqual([
      'Preview',
      en.artwork.previewNote,
      'Pocket 2',
      'Card, no insert',
      'Pocket 3',
      'Not exported',
    ]);
    fillText.mockRestore();
  });
});
