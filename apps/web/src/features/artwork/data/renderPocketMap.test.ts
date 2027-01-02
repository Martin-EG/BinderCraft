import { describe, expect, it, vi } from 'vitest';

import { readPngSize } from '@bindercraft/print';
import { es } from '@i18n/es';

import { createPocket } from '../testing/createPocket';
import { renderPocketMap } from './renderPocketMap';

describe('renderPocketMap', () => {
  it('writes the number and use of each pocket', async () => {
    const context = document.createElement('canvas').getContext('2d');
    const fillText = vi.spyOn(Object.getPrototypeOf(context), 'fillText');
    const png = await renderPocketMap(
      es,
      {
        sizeMm: { width: 132, height: 91 },
        pockets: [
          createPocket({ status: 'insert' }),
          createPocket({ pocket: 2, status: 'reserved' }),
        ],
      },
      'Mapa',
    );

    expect(readPngSize(png)).toEqual({ width: 780, height: 644 });
    expect(fillText.mock.calls.map(([line]) => line)).toEqual([
      'Mapa',
      es.artwork.mapNote,
      'Bolsillo 1',
      'Inserto',
      'Fila 1, columna 1',
      'Bolsillo 2',
      'Carta, sin inserto',
    ]);
    fillText.mockRestore();
  });
});
