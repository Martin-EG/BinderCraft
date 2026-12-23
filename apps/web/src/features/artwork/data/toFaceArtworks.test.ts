import { describe, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { toFaceArtworks } from './toFaceArtworks';

describe('toFaceArtworks', () => {
  it('pairs designs with their previews', () => {
    expect(toFaceArtworks([testDesign], { asset: 'https://files/asset' })).toEqual([
      { design: testDesign, previewUrl: 'https://files/asset' },
    ]);
  });

  it('reports a missing preview', () => {
    expect(() => toFaceArtworks([testDesign], {})).toThrow('missing');
  });
});
