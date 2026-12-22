import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useCardName } from '../../hooks/useCardName';
import { usePlacementSelection } from '../../hooks/usePlacementSelection';
import { Bar } from './SelectionBar.styles';

export const SelectionBar = () => {
  const { clear, placedCardId, removeSelected, selectedCardId } = usePlacementSelection();
  const getCardName = useCardName();
  const activeCardId = placedCardId ?? selectedCardId;
  const isActive = activeCardId !== null;

  const getInstruction = (cardId: string): string => {
    const cardName = getCardName(cardId);
    return placedCardId
      ? messages.workspace.pocketSelected(cardName)
      : messages.workspace.cardSelected(cardName);
  };

  const instruction = isActive ? getInstruction(activeCardId) : null;
  const removeButton = placedCardId ? (
    <Button onClick={removeSelected} size="compact" variant="secondary">
      {messages.workspace.removeCard}
    </Button>
  ) : null;
  const cancelButton = isActive ? (
    <Button onClick={clear} size="compact" variant="quiet">
      {messages.common.cancel}
    </Button>
  ) : null;

  return (
    <Bar $isActive={isActive}>
      <p role="status">{instruction}</p>
      {removeButton}
      {cancelButton}
    </Bar>
  );
};
