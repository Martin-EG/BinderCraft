import type { BinderArchive } from '../types/repository';

const STORAGE_KEY = 'test:archived-binders';

export const createLocalArchive = (storage: Storage): BinderArchive => {
  const listIds = async (): Promise<string[]> =>
    JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');

  return {
    listIds,
    setArchived: async (id, isArchived) => {
      const otherIds = (await listIds()).filter((archivedId) => archivedId !== id);
      const ids = isArchived ? [...otherIds, id] : otherIds;
      storage.setItem(STORAGE_KEY, JSON.stringify(ids));
    },
  };
};
