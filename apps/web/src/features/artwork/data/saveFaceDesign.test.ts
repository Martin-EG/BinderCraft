import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';

import { createTestImage } from '../testing/createTestImage';
import { testDesign } from '../testing/designFixture';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';
import { saveFaceDesign } from './saveFaceDesign';

const { framing, gapMode, region } = testDesign;
const settings = { framing, gapMode, region };
const listAssets = () => JSON.parse(localStorage.getItem('cloud:assets') ?? '[]');

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('saveFaceDesign', () => {
  it('uploads a new image once and reuses it for later edits', async () => {
    const upload = vi.spyOn(artworkStorage, 'upload');
    const image = createTestImage();
    const saved = await saveFaceDesign({
      designId: 'design',
      faceId: 'face',
      image,
      saved: null,
      settings,
    });
    const edited = await saveFaceDesign({
      designId: 'design',
      faceId: 'face',
      image,
      saved,
      settings,
    });

    expect(saved.design).toMatchObject({ width: 300, height: 200, revision: 1 });
    expect(edited.design).toMatchObject({ assetId: saved.design.assetId, revision: 2 });
    expect(upload).toHaveBeenCalledOnce();
  });

  it('removes the previous image after replacing it', async () => {
    const saved = await saveFaceDesign({
      designId: 'design',
      faceId: 'face',
      image: createTestImage(),
      saved: null,
      settings,
    });
    const { design } = await saveFaceDesign({
      designId: 'design',
      faceId: 'face',
      image: createTestImage(),
      saved,
      settings,
    });

    expect(listAssets()).toEqual([design.assetId]);
  });

  it('discards the new image after a conflict', async () => {
    const input = { designId: 'design', faceId: 'face', settings };
    const saved = await saveFaceDesign({
      ...input,
      image: createTestImage(),
      saved: null,
    });
    const stale = { ...saved, design: { ...saved.design, revision: 9 } };

    await expect(
      saveFaceDesign({ ...input, image: createTestImage(), saved: stale }),
    ).rejects.toBeInstanceOf(RevisionConflictError);
    expect(listAssets()).toEqual([saved.design.assetId]);
  });

  it('retries an uncertain failure with the same image', async () => {
    const save = vi.spyOn(designRepository, 'save');
    save.mockRejectedValueOnce(new Error('Offline'));
    const input = {
      designId: 'design',
      faceId: 'face',
      image: createTestImage(),
      saved: null,
      settings,
    };

    await expect(saveFaceDesign(input)).rejects.toThrow('Offline');
    await saveFaceDesign(input);
    expect(save.mock.calls[1]).toEqual(save.mock.calls[0]);
    expect(listAssets()).toHaveLength(1);
  });

  it('succeeds when only cleanup fails', async () => {
    const saved = await saveFaceDesign({
      designId: 'design',
      faceId: 'face',
      image: createTestImage(),
      saved: null,
      settings,
    });
    vi.spyOn(artworkStorage, 'remove').mockRejectedValue(new Error('Offline'));

    await expect(
      saveFaceDesign({
        designId: 'design',
        faceId: 'face',
        image: createTestImage(),
        saved,
        settings,
      }),
    ).resolves.toMatchObject({ design: { revision: 2 } });
  });
});
