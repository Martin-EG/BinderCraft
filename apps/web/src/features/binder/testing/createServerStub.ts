import { vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { RevisionConflictError } from '@bindercraft/shared/saving';

import { createRepositoryStub } from './createRepositoryStub';

const toContent = (binder: Binder): string => JSON.stringify({ ...binder, revision: 0 });

// Answers a repeated save like the save_binder function of the database.
export const createServerStub = (initial: Binder) => {
  let stored = initial;
  const save = async (binder: Binder): Promise<Binder> => {
    const isRepeat =
      stored.revision === binder.revision + 1 && toContent(stored) === toContent(binder);
    if (isRepeat) return stored;
    if (stored.revision !== binder.revision) throw new RevisionConflictError();
    stored = { ...binder, revision: binder.revision + 1 };
    return stored;
  };
  return {
    read: () => stored,
    repository: createRepositoryStub({ save: vi.fn(save) }),
  };
};
