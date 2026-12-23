import { create } from 'zustand';

import type { Card } from '@bindercraft/domain';

interface PickedCardState {
  readonly cards: readonly Card[];
  readonly savedIds: readonly string[];
  readonly add: (card: Card) => void;
  readonly release: (card: Card) => void;
  readonly markSaved: (cardId: string) => void;
}

// Catalog cards reach the account only when a saved binder uses them.
export const usePickedCardStore = create<PickedCardState>()((set) => ({
  cards: [],
  savedIds: [],
  add: (card) => set(({ cards }) => ({ cards: [card, ...cards] })),
  // Undo can bring a deleted card back, so it stays ready to be saved again.
  release: (card) =>
    set(({ cards, savedIds }) => ({
      cards: [card, ...cards.filter(({ id }) => id !== card.id)],
      savedIds: savedIds.filter((id) => id !== card.id),
    })),
  markSaved: (cardId) => set(({ savedIds }) => ({ savedIds: [...savedIds, cardId] })),
}));
