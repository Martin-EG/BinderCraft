import { create } from 'zustand';

import type { Card } from '@bindercraft/domain';

interface PickedCardState {
  readonly cards: readonly Card[];
  readonly savedIds: readonly string[];
  readonly add: (card: Card) => void;
  readonly markSaved: (cardId: string) => void;
}

// Catalog cards reach the account only when a saved binder uses them.
export const usePickedCardStore = create<PickedCardState>()((set) => ({
  cards: [],
  savedIds: [],
  add: (card) => set(({ cards }) => ({ cards: [card, ...cards] })),
  markSaved: (cardId) => set(({ savedIds }) => ({ savedIds: [...savedIds, cardId] })),
}));
