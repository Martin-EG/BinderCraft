import type { Binder } from '@bindercraft/domain';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import type { CardRepository } from '@features/cards/types/repository';

export const savePickedCards = async (
  repository: Pick<CardRepository, 'save'>,
  binder: Binder,
): Promise<void> => {
  const { cards, markSaved, savedIds } = usePickedCardStore.getState();
  const placedIds = new Set(
    binder.leaves
      .flatMap(({ back, front }) => [...front.placements, ...back.placements])
      .map(({ cardId }) => cardId),
  );
  const pending = cards.filter(({ id }) => placedIds.has(id) && !savedIds.includes(id));

  await Promise.all(
    pending.map(async (card) => {
      await repository.save(card);
      markSaved(card.id);
    }),
  );
};
