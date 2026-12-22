import type { Card } from '@bindercraft/domain';

export const mergeSavedPicks = (
  stored: readonly Card[],
  picked: readonly Card[],
  savedIds: readonly string[],
): Card[] => {
  const storedIds = new Set(stored.map(({ id }) => id));
  const missing = picked.filter(({ id }) => savedIds.includes(id) && !storedIds.has(id));
  return [...missing, ...stored];
};
