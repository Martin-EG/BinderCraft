import { binderSchema } from '@bindercraft/contracts';
import type { Binder } from '@bindercraft/domain';

import type { BinderRepository } from '../types/repository';
import { RevisionConflictError } from './RevisionConflictError';

const KEY_PREFIX = 'bindercraft:binder:';

const toKey = (id: string): string => `${KEY_PREFIX}${id}`;

const parseBinder = (serialized: string): Binder | null => {
  try {
    return binderSchema.safeParse(JSON.parse(serialized)).data ?? null;
  } catch {
    return null;
  }
};

export const createBinderRepository = (getStorage: () => Storage): BinderRepository => {
  const read = (id: string): Binder | null => {
    const serialized = getStorage().getItem(toKey(id));
    if (serialized === null) return null;
    const binder = parseBinder(serialized);
    if (!binder) throw new Error('Stored binder is invalid');
    return binder;
  };

  return {
    list: async () => {
      const storage = getStorage();
      return Array.from({ length: storage.length }, (_, index) => storage.key(index))
        .filter((key) => key?.startsWith(KEY_PREFIX))
        .map((key) => parseBinder(storage.getItem(key ?? '') ?? ''))
        .filter((binder) => binder !== null)
        .sort((first, second) => first.name.localeCompare(second.name));
    },
    get: async (id) => read(id),
    save: async (binder) => {
      const storedRevision = read(binder.id)?.revision ?? 0;
      if (storedRevision !== binder.revision) throw new RevisionConflictError();
      const saved = { ...binder, revision: binder.revision + 1 };
      getStorage().setItem(toKey(saved.id), JSON.stringify(saved));
      return saved;
    },
    remove: async (id) => getStorage().removeItem(toKey(id)),
  };
};

export const binderRepository = createBinderRepository(() => window.localStorage);
