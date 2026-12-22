import { messages } from '@i18n/messages';

import { useCards } from './useCards';

export const useCardName = (): ((cardId: string) => string) => {
  const { data: cards = [] } = useCards();
  return (cardId) =>
    cards.find(({ id }) => id === cardId)?.name ?? messages.workspace.unknownCard;
};
