import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createEditedLayer } from '../testing/createEditedLayer';
import { testDesign } from '../testing/designFixture';
import { createStudioState } from './createStudioState';

const input = {
  face: artworkFace,
  geometry: testTemplate.geometry,
  saved: null,
  taken: [],
};

describe('createStudioState', () => {
  it('starts a new design with free pockets', () => {
    expect(createStudioState(input)).toEqual({
      gapMode: 'compensated',
      layers: [],
      region: [
        { column: 0, row: 0 },
        { column: 1, row: 0 },
      ],
      selectedId: null,
    });
  });

  it('opens a saved design with its top layer', () => {
    const layers = [createEditedLayer(), createEditedLayer({ id: 'top' })];
    const design = { ...testDesign, gapMode: 'continuous' as const };

    expect(createStudioState({ ...input, saved: { design, layers } })).toEqual({
      gapMode: 'continuous',
      layers,
      region: design.region,
      selectedId: 'top',
    });
  });
});
