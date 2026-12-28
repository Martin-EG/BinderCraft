import { describe, expect, it, vi } from 'vitest';

import { removeAllAssets } from './removeAllAssets';

type Bucket = Parameters<typeof removeAllAssets>[0];

const setup = (assetIds: readonly string[], canRemove = true) => {
  const files = new Set(
    assetIds.flatMap((id) => [`user/${id}/original`, `user/${id}/preview`]),
  );
  const bucket = {
    list: vi.fn(async (folder: string, { limit }: { limit: number }) => {
      const paths = [...files].filter((path) => path.startsWith(`${folder}/`));
      const names = new Set(paths.map((path) => path.split('/')[1]));
      const data = [...names].slice(0, limit).map((name) => ({ name }));
      return { data, error: null as Error | null };
    }),
    remove: vi.fn(async (paths: string[]) => ({
      data: canRemove ? paths.filter((path) => files.delete(path)) : [],
      error: null as Error | null,
    })),
  };
  return {
    bucket,
    files,
    remove: () => removeAllAssets(bucket as unknown as Bucket, 'user'),
  };
};

describe('removeAllAssets', () => {
  it('removes every file, also when there are many', async () => {
    const { bucket, files, remove } = setup(
      Array.from({ length: 230 }, (_, index) => `asset-${index}`),
    );
    await remove();

    expect(files.size).toBe(0);
    expect(bucket.remove).toHaveBeenCalledTimes(3);
  });

  it('removes nothing from an empty account', async () => {
    const { bucket, remove } = setup([]);
    await remove();

    expect(bucket.remove).not.toHaveBeenCalled();
  });

  it('stops when files stay in place', async () => {
    const { bucket, remove } = setup(['asset'], false);

    await expect(remove()).rejects.toThrow('could not be removed');
    expect(bucket.remove).toHaveBeenCalledOnce();
  });

  it('reports failures', async () => {
    const { bucket, remove } = setup(['asset']);
    bucket.remove.mockResolvedValueOnce({ data: [], error: new Error('Denied') });
    await expect(remove()).rejects.toThrow('Denied');
    bucket.list.mockResolvedValueOnce({ data: [], error: new Error('Offline') });
    await expect(remove()).rejects.toThrow('Offline');
  });
});
