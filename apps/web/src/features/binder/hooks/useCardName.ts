import { useMessages } from '@i18n/useMessages';

import { useCardLookup } from './useCardLookup';
import { useCards } from './useCards';

export const useCardName = (): ((cardId: string) => string) => {
  const messages = useMessages();
  const findCard = useCardLookup();
  const { isPending } = useCards();
  const missingName = isPending
    ? messages.common.loading
    : messages.workspace.unknownCard;
  return (cardId) => findCard(cardId)?.name ?? missingName;
};
