import { afterEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { artworkStorage } from './artworkStorage';
import { toSavedPrintDesign } from './toSavedPrintDesign';

const { geometry } = testTemplate;

afterEach(() => vi.unstubAllGlobals());

describe('toSavedPrintDesign', () => {
  it('downloads the original only when printing and then frees it', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ close, height: 1, width: 1 }));
    const download = vi.spyOn(artworkStorage, 'downloadOriginal');
    const design = toSavedPrintDesign(testDesign, artworkFace, geometry);
    expect(design).toMatchObject({
      framing: { zoom: 1.5, focusX: 0.25, focusY: 0.75 },
      size: { height: 200, width: 300 },
    });
    expect(download).not.toHaveBeenCalled();

    const opened = await design?.openSource();
    expect(download).toHaveBeenCalledExactlyOnceWith(testDesign.assetId);
    opened?.release();
    expect(close).toHaveBeenCalledOnce();
  });

  it('skips artwork that is fully covered by cards', () => {
    const covered = { ...testDesign, region: [{ row: 1, column: 0 }] };

    expect(toSavedPrintDesign(covered, artworkFace, geometry)).toBeNull();
  });
});
