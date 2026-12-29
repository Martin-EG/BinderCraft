import type { Card } from '@bindercraft/domain';

export const createCardIndex = (
  ...listsByPriority: readonly (readonly Card[])[]
): ReadonlyMap<string, Card> =>
  new Map(
    listsByPriority
      .flat()
      .toReversed()
      .map((card) => [card.id, card]),
  );
