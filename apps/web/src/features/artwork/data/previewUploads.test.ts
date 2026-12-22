import { beforeEach, expect, it, vi } from 'vitest';

import { previewUploads } from './previewUploads';

const listAssets = () => JSON.parse(localStorage.getItem('cloud:assets') ?? '[]');

beforeEach(() => localStorage.clear());

it('uploads each content once until it is discarded', async () => {
  const createPreview = vi.fn(async () => new Blob(['preview']));
  const assetId = await previewUploads.upload('first', createPreview);
  expect(await previewUploads.upload('first', createPreview)).toBe(assetId);
  expect(await previewUploads.upload('second', createPreview)).not.toBe(assetId);
  expect(createPreview).toHaveBeenCalledTimes(2);

  await previewUploads.discard();
  await previewUploads.discard();
  expect(listAssets()).toEqual([assetId]);
  await previewUploads.upload('second', createPreview);
  expect(createPreview).toHaveBeenCalledTimes(3);
});
