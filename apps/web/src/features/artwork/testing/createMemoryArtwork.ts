import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';

import type { ArtworkStorage, DesignRepository, FaceDesign } from '../types/design';
import { createImageFile } from './createImageFile';

const DESIGNS_KEY = 'cloud:designs';
const ASSETS_KEY = 'cloud:assets';

// The binder is ignored because each test works with a single one unless it copies.
export const createMemoryDesignRepository = (storage: Storage): DesignRepository => {
  const read = (): FaceDesign[] => JSON.parse(storage.getItem(DESIGNS_KEY) ?? '[]');
  const write = (designs: FaceDesign[]) =>
    storage.setItem(DESIGNS_KEY, JSON.stringify(designs));
  const getOthers = (id: string) => read().filter((design) => design.id !== id);

  return {
    list: async () => read(),
    remove: async (id) => write(getOthers(id)),
    save: async (design) => {
      const current = read().find(({ id }) => id === design.id);
      if ((current?.revision ?? 0) !== design.revision) throw new RevisionConflictError();
      const saved = { ...design, revision: design.revision + 1 };
      write([...getOthers(design.id), saved]);
      return saved;
    },
  };
};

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
    upload: (id) => add(id),
    uploadPreview: (id) => add(id),
  };
};
