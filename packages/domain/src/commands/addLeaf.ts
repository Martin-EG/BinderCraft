import { DomainError } from '../errors/DomainError';
import type { Binder, BinderLeaf } from '../types/binder';
import type { BinderTemplate } from '../types/template';

export const addLeaf = (
  binder: Binder,
  template: BinderTemplate,
  leaf: BinderLeaf,
  toIndex = binder.leaves.length,
): Binder => {
  if (binder.leaves.length >= template.maxLeaves) {
    throw new DomainError('CAPACITY_REACHED');
  }
  if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex > binder.leaves.length) {
    throw new DomainError('INVALID_LEAF_INDEX');
  }
  return { ...binder, leaves: binder.leaves.toSpliced(toIndex, 0, leaf) };
};
