import { messages } from '@i18n/messages';

import { useCardLookup } from './useCardLookup';

export const useCardName = (): ((cardId: string) => string) => {
  const findCard = useCardLookup();
  return (cardId) => findCard(cardId)?.name ?? messages.workspace.unknownCard;
};
