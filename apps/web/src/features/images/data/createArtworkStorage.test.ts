import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { createExif, createPngChunk } from '@bindercraft/images/testing';

import { createArtworkStorage } from './createArtworkStorage';

const setup = (error: Error | null = null, userId: string | null = 'user') => {
  const bucket = {
    copy: vi.fn(async () => ({ data: {}, error })),
    createSignedUrls: vi.fn(async (paths: string[]) => ({
      data: paths.map((path) => ({
        path,
        signedUrl: path.includes('missing') ? null : `https://files/${path}`,
      })),
      error,
    })),
    download: vi.fn(async () => ({
      data: new Blob(['art'], { type: 'image/png' }),
      error,
    })),
    list: vi.fn(async () => ({ data: [], error })),
    remove: vi.fn(async () => ({ data: [], error })),
  };
  const invoke = vi.fn<(address: string, options: { body: Blob }) => Promise<unknown>>(
    async () => ({ data: {}, error }),
  );
  const from = vi.fn(() => bucket);
  const session = userId ? { user: { id: userId } } : null;
  const client = {
    auth: { getSession: async () => ({ data: { session }, error: null }) },
    functions: { invoke },
    storage: { from },
  } as unknown as SupabaseClient;
  return { bucket, from, invoke, storage: createArtworkStorage(() => client) };
};

const PNG_START = [...[137, 80, 78, 71, 13, 10, 26, 10], ...createPngChunk('IHDR', [1])];
const files = {
  original: new Blob(
    [new Uint8Array([...PNG_START, ...createPngChunk('eXIf', createExif(1))])],
    { type: 'image/png' },
  ),
  preview: new Blob(['preview']),
};

describe('createArtworkStorage', () => {
  it('sends both files to the function that checks them', async () => {
    const { from, invoke, storage } = setup();
    await storage.upload('asset', files);

    expect(invoke.mock.calls).toEqual([
      ['store-image?asset=asset&role=original', { body: expect.any(Blob) }],
      ['store-image?asset=asset&role=preview', { body: files.preview }],
    ]);
    expect(from).not.toHaveBeenCalled();
  });

  it('waits for both files before it reports a failure', async () => {
    const { invoke, storage } = setup();
    let finish = () => {};
    invoke.mockResolvedValueOnce({ error: new Error('Denied') });
    invoke.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = () => resolve({ error: null });
      }),
    );
    const onSettled = vi.fn();
    const uploading = storage.upload('asset', files).finally(onSettled);
    await vi.waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
    expect(onSettled).not.toHaveBeenCalled();

    finish();
    await expect(uploading).rejects.toThrow('Denied');
  });

  it('uploads the original without its hidden data', async () => {
    const { invoke, storage } = setup();
    await storage.upload('asset', files);
    const original = invoke.mock.calls[0]?.[1].body;
    const bytes = new Uint8Array((await original?.arrayBuffer()) ?? []);

    expect([...bytes]).toEqual(PNG_START);
    expect(original?.type).toBe('image/png');
  });

  it('uploads nothing when hidden data cannot be removed', async () => {
    const { invoke, storage } = setup();
    const original = new Blob(['unknown']);

    await expect(storage.upload('asset', { ...files, original })).rejects.toThrow('type');
    expect(invoke).not.toHaveBeenCalled();
  });

  it('copies, downloads and removes complete assets', async () => {
    const { bucket, storage } = setup();
    await storage.copy('asset', 'copy');
    await storage.remove(['asset']);

    expect(bucket.copy.mock.calls).toEqual([
      ['user/asset/original', 'user/copy/original'],
      ['user/asset/preview', 'user/copy/preview'],
    ]);
    expect(bucket.remove).toHaveBeenCalledExactlyOnceWith([
      'user/asset/original',
      'user/asset/preview',
    ]);
    expect(await storage.downloadOriginal('asset')).toMatchObject({ type: 'image/png' });
  });

  it('looks for all files only in the account folder', async () => {
    const { bucket, storage } = setup();
    await storage.removeAll();

    expect(bucket.list).toHaveBeenCalledExactlyOnceWith('user', expect.anything());
  });

  it('handles previews without an original', async () => {
    const { bucket, invoke, storage } = setup();
    await storage.copyPreview('asset', 'copy');
    await storage.uploadPreview('asset', files.preview);

    expect(bucket.copy.mock.calls).toEqual([['user/asset/preview', 'user/copy/preview']]);
    expect(invoke.mock.calls).toEqual([
      ['store-image?asset=asset&role=preview', { body: files.preview }],
    ]);
  });

  it('signs previews and omits missing files', async () => {
    const { bucket, storage } = setup();

    expect(await storage.getPreviewUrls(['asset', 'missing'])).toEqual({
      asset: 'https://files/user/asset/preview',
    });
    expect(bucket.createSignedUrls).toHaveBeenCalledWith(expect.anything(), 3600);
  });

  it('skips empty requests', async () => {
    const { bucket, storage } = setup();
    await storage.remove([]);

    expect(await storage.getPreviewUrls([])).toEqual({});
    expect(bucket.remove).not.toHaveBeenCalled();
  });

  it('surfaces storage and session failures', async () => {
    const { storage } = setup(new Error('Denied'));
    const actions = [
      () => storage.upload('asset', files),
      () => storage.uploadPreview('asset', files.preview),
      () => storage.copy('asset', 'copy'),
      () => storage.copyPreview('asset', 'copy'),
      () => storage.remove(['asset']),
      () => storage.removeAll(),
      () => storage.downloadOriginal('asset'),
      () => storage.getPreviewUrls(['asset']),
    ];

    for (const action of actions) await expect(action()).rejects.toThrow('Denied');
    await expect(setup(null, null).storage.remove(['asset'])).rejects.toThrow(
      'Authentication required',
    );
  });
});
