import { DomainError } from '../errors/DomainError';
import type { Binder } from '../types/binder';

export const moveLeaf = (binder: Binder, leafId: string, toIndex: number): Binder => {
  const leaf = binder.leaves.find(({ id }) => id === leafId);
  if (!leaf) throw new DomainError('LEAF_NOT_FOUND');
  if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= binder.leaves.length) {
    throw new DomainError('INVALID_LEAF_INDEX');
  }

  const others = binder.leaves.filter(({ id }) => id !== leafId);
  return { ...binder, leaves: others.toSpliced(toIndex, 0, leaf) };
};
