import type { Card } from '@bindercraft/domain';
import { discardAsset } from '@features/artwork/data/discardAsset';

import { CardInUseError } from './CardInUseError';
import { cardRepository } from './cardRepository';
import { readAfterSave } from './pendingSave';
import { usePickedCardStore } from './pickedCardStore';
import { useWorkspaceStore } from './workspaceStore';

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
