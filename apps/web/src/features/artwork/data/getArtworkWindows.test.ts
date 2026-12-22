import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { getArtworkWindows } from './getArtworkWindows';

const { geometry } = testTemplate;
const design = {
  ...testDesign,
  width: 1270,
  height: 889,
  gapMode: 'continuous' as const,
  framing: { zoom: 100, horizontal: 50, vertical: 50 },
};

describe('getArtworkWindows', () => {
  it('splits an image into neighboring crops', () => {
    const [left, right] = getArtworkWindows(design, artworkFace, geometry);

    expect(left?.crop.left).toBeCloseTo(0, 6);
    expect(left?.crop.width).toBeCloseTo(0.5, 6);
    expect(right?.crop.left).toBeCloseTo(0.5, 6);
    expect(right?.position).toEqual({ row: 0, column: 1 });
  });

  it('centers inserts inside their pockets', () => {
    const [window] = getArtworkWindows(design, artworkFace, geometry);
    const { aperture, margin } = geometry;

    expect((window?.rect.x ?? 0) + (window?.rect.width ?? 0) / 2).toBeCloseTo(
      margin.left + aperture.width / 2,
      6,
    );
  });

  it('skips cards and empty designs', () => {
    const reserved = {
      ...design,
      region: [
        { row: 1, column: 0 },
        { row: 0, column: 0 },
      ],
    };

    expect(getArtworkWindows(reserved, artworkFace, geometry)).toHaveLength(1);
    expect(getArtworkWindows({ ...design, region: [] }, artworkFace, geometry)).toEqual(
      [],
    );
  });
});
