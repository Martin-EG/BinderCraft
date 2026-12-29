import type { Binder, CreateId } from '../types/binder';
import { duplicateLeaf } from './duplicateLeaf';
import { normalizeBinderName } from './normalizeBinderName';

export const duplicateBinder = (
  binder: Binder,
  name: string,
  createId: CreateId,
): Binder => ({
  ...binder,
  id: createId(),
  name: normalizeBinderName(name),
  revision: 0,
  leaves: binder.leaves.map((leaf) => duplicateLeaf(leaf, createId)),
});
