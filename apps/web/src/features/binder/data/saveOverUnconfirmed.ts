import type { Binder } from '@bindercraft/domain';
import { RevisionConflictError } from '@bindercraft/shared/saving';

import type { BinderRepository } from '../types/repository';

interface UnconfirmedSave {
  readonly binder: Binder;
  readonly revision: number;
  readonly unconfirmed: readonly Binder[];
  readonly onConfirm?: (binder: Binder, revision: number) => void;
}

// The server answers a repeated save with its revision only when the content matches.
const findApplied = async (
  repository: BinderRepository,
  { revision, unconfirmed }: UnconfirmedSave,
) => {
  for (const binder of unconfirmed) {
    try {
      const saved = await repository.save({ ...binder, revision });
      return { binder, revision: saved.revision };
    } catch (error) {
      if (!(error instanceof RevisionConflictError)) throw error;
    }
  }
  return null;
};

export const saveOverUnconfirmed = async (
  repository: BinderRepository,
  attempt: UnconfirmedSave,
): Promise<Binder> => {
  const { binder, onConfirm, revision } = attempt;
  try {
    return await repository.save({ ...binder, revision });
  } catch (error) {
    if (!(error instanceof RevisionConflictError)) throw error;
    const applied = await findApplied(repository, attempt);
    if (!applied) throw error;
    onConfirm?.(applied.binder, applied.revision);
    return repository.save({ ...binder, revision: applied.revision });
  }
};
