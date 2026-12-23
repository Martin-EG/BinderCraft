import { afterEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign, testLayer } from '../testing/designFixture';
import { toSavedPrintDesign } from './toSavedPrintDesign';

const { geometry } = testTemplate;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('toSavedPrintDesign', () => {
  it('downloads visible originals only when printing and then frees them', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ close, height: 1, width: 1 }));
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
    const download = vi.spyOn(artworkStorage, 'downloadOriginal');
    const hidden = { ...testLayer, assetId: 'hidden', isVisible: false };
    const layers = [hidden, testLayer];
    const design = toSavedPrintDesign({ ...testDesign, layers }, artworkFace, geometry);
    expect(design?.images).toEqual([testLayer]);
    expect(download).not.toHaveBeenCalled();

    const opened = await design?.openLayers();
    expect(download).toHaveBeenCalledExactlyOnceWith(testLayer.assetId);
    opened?.release();
    expect(close).toHaveBeenCalledOnce();
  });

  it('prints designs saved before layers', () => {
    expect(toSavedPrintDesign(testDesign, artworkFace, geometry)?.images).toMatchObject([
      { assetId: 'asset', height: 200, scale: 150, width: 300 },
    ]);
  });

  it('skips artwork that is covered by cards or completely hidden', () => {
    const covered = { ...testDesign, region: [{ row: 1, column: 0 }] };
    const hidden = { ...testDesign, layers: [{ ...testLayer, isVisible: false }] };

    expect(toSavedPrintDesign(covered, artworkFace, geometry)).toBeNull();
    expect(toSavedPrintDesign(hidden, artworkFace, geometry)).toBeNull();
  });
});
