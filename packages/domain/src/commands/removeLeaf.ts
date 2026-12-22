import { hasLeafContent } from '../binder/hasLeafContent';
import { DomainError } from '../errors/DomainError';
import type { Binder } from '../types/binder';
import type { RemoveLeafCommand } from '../types/command';

export const removeLeaf = (
  binder: Binder,
  { discardContent, leafId }: Omit<RemoveLeafCommand, 'type'>,
): Binder => {
  const leaf = binder.leaves.find(({ id }) => id === leafId);
  if (!leaf) throw new DomainError('LEAF_NOT_FOUND');
  if (binder.leaves.length === 1) throw new DomainError('LAST_LEAF');
  if (hasLeafContent(leaf) && !discardContent) throw new DomainError('LEAF_HAS_CONTENT');

  return { ...binder, leaves: binder.leaves.filter(({ id }) => id !== leafId) };
};
