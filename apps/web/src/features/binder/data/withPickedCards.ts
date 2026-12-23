import type { CardRepository } from '@features/cards/types/repository';

import type { BinderRepository } from '../types/repository';
import { savePickedCards } from './savePickedCards';

export const withPickedCards = (
  binders: BinderRepository,
  cards: Pick<CardRepository, 'save'>,
): BinderRepository => ({
  ...binders,
  save: async (binder) => {
    await savePickedCards(cards, binder);
    return binders.save(binder);
  },
});
