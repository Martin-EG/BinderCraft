import { RevisionConflictError } from '@bindercraft/shared/saving';

import type { DesignRepository, FaceDesign } from '../types/design';

const DESIGNS_KEY = 'cloud:designs';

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
