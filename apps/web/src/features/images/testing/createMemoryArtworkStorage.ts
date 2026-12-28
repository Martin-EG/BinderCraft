import type { ArtworkStorage } from '../types/storage';
import { createImageFile } from './createImageFile';

const ASSETS_KEY = 'cloud:assets';

export const createMemoryArtworkStorage = (storage: Storage): ArtworkStorage => {
  const read = (): string[] => JSON.parse(storage.getItem(ASSETS_KEY) ?? '[]');
  const write = (ids: string[]) => storage.setItem(ASSETS_KEY, JSON.stringify(ids));
  const add = async (id: string) => write([...read(), id]);

  return {
    copy: (_, newAssetId) => add(newAssetId),
    copyPreview: (_, newAssetId) => add(newAssetId),
    downloadOriginal: async () => createImageFile(),
    getPreviewUrls: async (ids) =>
      Object.fromEntries(ids.map((id) => [id, `https://files/${id}`])),
    remove: async (ids) => write(read().filter((id) => !ids.includes(id))),
    removeAll: async () => write([]),
    upload: (id) => add(id),
    uploadPreview: (id) => add(id),
  };
};
