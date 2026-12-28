import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RevisionConflictError } from '@bindercraft/shared/saving';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { testDesign } from '../testing/designFixture';
import { artworkUploads } from './artworkUploads';
import { designRepository } from './designRepository';
import { listDesignAssets } from './listDesignAssets';
import type { SaveDesignInput } from './saveFaceDesign';
import { saveFaceDesign } from './saveFaceDesign';

const createInput = (overrides: Partial<SaveDesignInput> = {}): SaveDesignInput => ({
  designId: 'design',
  faceId: 'face',
  layers: [createEditedLayer()],
  layout: { gapMode: testDesign.gapMode, region: testDesign.region },
  plan: {
    masterMm: { height: 100, width: 150 },
    masterPixels: { height: 200, width: 300 },
    windows: [],
  },
  saved: null,
  ...overrides,
});
const listAssets = (): string[] =>
  JSON.parse(localStorage.getItem('cloud:assets') ?? '[]').toSorted();

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('saveFaceDesign', () => {
  it('uploads a shared image once and refreshes the preview', async () => {
    const upload = vi.spyOn(artworkStorage, 'upload');
    const layer = createEditedLayer();
    const layers = [layer, { ...layer, id: 'copy' }];
    const input = createInput({ layers });
    const saved = await saveFaceDesign(input);
    const edited = await saveFaceDesign({ ...input, saved });

    expect(saved.design).toMatchObject({
      framing: { horizontal: 50, vertical: 50, zoom: 100 },
      height: 200,
      layers: [{ height: 200, id: 'layer', kind: 'image', width: 300 }, { id: 'copy' }],
      revision: 1,
      width: 300,
    });
    expect(saved.layers).toBe(layers);
    expect(edited.design).toMatchObject({ layers: saved.design.layers, revision: 2 });
    expect(edited.design.assetId).not.toBe(saved.design.assetId);
    expect(upload).toHaveBeenCalledOnce();
    expect(listAssets()).toEqual(listDesignAssets(edited.design).toSorted());
  });

  it('removes images that no layer uses anymore', async () => {
    const kept = createEditedLayer();
    const saved = await saveFaceDesign(
      createInput({ layers: [kept, createEditedLayer({ id: 'old' })] }),
    );
    const { design } = await saveFaceDesign(createInput({ layers: [kept], saved }));

    expect(listAssets()).toEqual(listDesignAssets(design).toSorted());
    expect(listAssets()).toHaveLength(2);
  });

  it('saves an image that was removed, saved and brought back', async () => {
    const layers = [createEditedLayer(), createEditedLayer({ id: 'removed' })];
    const first = await saveFaceDesign(createInput({ layers }));
    const second = await saveFaceDesign(
      createInput({ layers: layers.slice(0, 1), saved: first }),
    );
    const { design } = await saveFaceDesign(createInput({ layers, saved: second }));

    expect(listAssets()).toEqual(listDesignAssets(design).toSorted());
    expect(listAssets()).toHaveLength(3);
  });

  it('keeps the image of a design saved before layers', async () => {
    await artworkStorage.copy('', testDesign.assetId);
    await designRepository.save({ ...testDesign, revision: 0 });
    const layers = [createEditedLayer()];
    layers.forEach(({ image }) =>
      artworkUploads.register(image.file, testDesign.assetId),
    );
    const { design } = await saveFaceDesign(
      createInput({ layers, saved: { design: testDesign, layers } }),
    );

    expect(design.layers).toMatchObject([{ assetId: testDesign.assetId }]);
    expect(listAssets()).toContain(testDesign.assetId);
  });

  it('discards only new files after a conflict', async () => {
    const saved = await saveFaceDesign(createInput());
    const assets = listAssets();
    const stale = { ...saved, design: { ...saved.design, revision: 9 } };
    const layers = [createFillLayer(), ...saved.layers, createEditedLayer({ id: 'new' })];

    await expect(
      saveFaceDesign(createInput({ layers, saved: stale })),
    ).rejects.toBeInstanceOf(RevisionConflictError);
    expect(listAssets()).toEqual(assets);
  });

  it('retries an uncertain failure with the same files', async () => {
    const save = vi.spyOn(designRepository, 'save');
    save.mockRejectedValueOnce(new Error('Offline'));
    const input = createInput();

    await expect(saveFaceDesign(input)).rejects.toThrow('Offline');
    await saveFaceDesign(input);
    expect(save.mock.calls[1]).toEqual(save.mock.calls[0]);
    expect(listAssets()).toHaveLength(2);
  });

  it('succeeds when only cleanup fails', async () => {
    const saved = await saveFaceDesign(createInput());
    vi.spyOn(artworkStorage, 'remove').mockRejectedValue(new Error('Offline'));

    await expect(saveFaceDesign(createInput({ saved }))).resolves.toMatchObject({
      design: { revision: 2 },
    });
  });

  it('saves text and color without uploading an original', async () => {
    const upload = vi.spyOn(artworkStorage, 'upload');
    const layers = [createFillLayer(), createTextLayer()];
    const { design } = await saveFaceDesign(createInput({ layers }));

    expect(design.layers).toEqual(layers);
    expect(upload).not.toHaveBeenCalled();
    expect(listAssets()).toEqual([design.assetId]);
  });
});
