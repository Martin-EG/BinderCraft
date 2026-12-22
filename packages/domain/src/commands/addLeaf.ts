import { DomainError } from '../errors/DomainError';
import type { Binder, BinderLeaf } from '../types/binder';
import type { BinderTemplate } from '../types/template';

export const addLeaf = (
  binder: Binder,
  template: BinderTemplate,
  leaf: BinderLeaf,
): Binder => {
  if (binder.leaves.length >= template.maxLeaves) {
    throw new DomainError('CAPACITY_REACHED');
  }
  return { ...binder, leaves: [...binder.leaves, leaf] };
};
