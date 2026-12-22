import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign, testLayer } from '../testing/designFixture';
import type { FaceDesign } from '../types/design';
import { getDesignLayers } from './getDesignLayers';

const read = (design: FaceDesign) =>
  getDesignLayers(design, artworkFace, testTemplate.geometry);

describe('getDesignLayers', () => {
  it('returns stored layers', () => {
    const layers = [testLayer];

    expect(read({ ...testDesign, layers })).toBe(layers);
  });

  it('presents an older design as one layer', () => {
    expect(read(testDesign)).toMatchObject([{ assetId: 'asset', id: 'design' }]);
    expect(read({ ...testDesign, region: [] })).toEqual([]);
  });
});
