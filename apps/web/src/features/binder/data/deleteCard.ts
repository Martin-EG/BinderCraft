import type { Card } from '@bindercraft/domain';
import { CardInUseError } from '@features/cards/data/CardInUseError';
import { cardRepository } from '@features/cards/data/cardRepository';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { discardAsset } from '@features/images/data/discardAsset';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { readAfterSave } from './pendingSave';

export const deleteCard = async (card: Card): Promise<void> => {
  const { select, selection, session } = useWorkspaceStore.getState();
  const isPlaced = session?.history.present.leaves
    .flatMap(({ back, front }) => [...front.placements, ...back.placements])
    .some(({ cardId }) => cardId === card.id);
  if (isPlaced) throw new CardInUseError();

  await readAfterSave(() => cardRepository.remove(card.id));
  if (selection?.kind === 'card' && selection.cardId === card.id) select(null);
  usePickedCardStore.getState().release({ ...card, photo: undefined });
  if (card.photo) await discardAsset(card.photo.assetId);
};
