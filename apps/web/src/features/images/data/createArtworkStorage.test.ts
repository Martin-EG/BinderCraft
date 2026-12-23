import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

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
    remove: vi.fn(async () => ({ data: [], error })),
    upload: vi.fn(async () => ({ data: {}, error })),
  };
  const from = vi.fn(() => bucket);
  const session = userId ? { user: { id: userId } } : null;
  const client = {
    auth: { getSession: async () => ({ data: { session }, error: null }) },
    storage: { from },
  } as unknown as SupabaseClient;
  return { bucket, from, storage: createArtworkStorage(() => client) };
};

const files = { original: new Blob(['original']), preview: new Blob(['preview']) };

describe('createArtworkStorage', () => {
  it('uploads both files inside the account folder', async () => {
    const { bucket, from, storage } = setup();
    await storage.upload('asset', files);

    expect(from).toHaveBeenCalledWith('artwork');
    expect(bucket.upload.mock.calls).toEqual([
      ['user/asset/original', files.original],
      ['user/asset/preview', files.preview],
    ]);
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

  it('handles previews without an original', async () => {
    const { bucket, storage } = setup();
    await storage.copyPreview('asset', 'copy');
    await storage.uploadPreview('asset', files.preview);

    expect(bucket.copy.mock.calls).toEqual([['user/asset/preview', 'user/copy/preview']]);
    expect(bucket.upload.mock.calls).toEqual([['user/asset/preview', files.preview]]);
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
      () => storage.downloadOriginal('asset'),
      () => storage.getPreviewUrls(['asset']),
    ];

    for (const action of actions) await expect(action()).rejects.toThrow('Denied');
    await expect(setup(null, null).storage.remove(['asset'])).rejects.toThrow(
      'Authentication required',
    );
  });
});
