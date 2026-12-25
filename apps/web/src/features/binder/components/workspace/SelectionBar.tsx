import { useState } from 'react';

import { useIsBelow } from '@bindercraft/shared/design';
import { Button } from '@bindercraft/shared/ui';
import { useCardName } from '@features/cards/hooks/useCardName';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { describeAddress } from '../../data/describeAddress';
import { usePickerTarget } from '../../hooks/usePickerTarget';
import { useTargetLabel } from '../../hooks/useTargetLabel';
import { CardDetailsDialog } from './CardDetailsDialog';
import { Bar } from './SelectionBar.styles';

export const SelectionBar = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { clear, placedCardId, removeSelected, selectedAddress, selectedCardId } =
    usePlacementSelection();
  const getCardName = useCardName();
  const [isShowingDetails, setIsShowingDetails] = useState(false);
  const activeCardId = placedCardId ?? selectedCardId;
  const isActive = activeCardId !== null;
  const { close, replace } = usePickerTarget();
  const targetLabel = useTargetLabel();
  const hasSheet = useIsBelow('desktop');
  const isChoosing = !isActive && !hasSheet && targetLabel !== null;

  const getInstruction = (cardId: string): string => {
    const cardName = getCardName(cardId);
    return placedCardId
      ? messages.workspace.pocketSelected(cardName)
      : messages.workspace.cardSelected(cardName);
  };

  const choice = isChoosing ? targetLabel : null;
  const instruction = isActive ? getInstruction(activeCardId) : choice;
  const placedButtons = selectedAddress ? (
    <>
      <Button onClick={() => replace(selectedAddress)} size="compact" variant="secondary">
        {messages.workspace.replaceCard}
      </Button>
      <Button onClick={removeSelected} size="compact" variant="secondary">
        {messages.workspace.removeCard}
      </Button>
    </>
  ) : null;
  const cardButtons = isActive ? (
    <>
      <Button
        onClick={() => setIsShowingDetails(true)}
        size="compact"
        variant="secondary"
      >
        {messages.cardDetails.open}
      </Button>
      {placedButtons}
    </>
  ) : null;
  const cancelButton =
    isActive || isChoosing ? (
      <Button onClick={isActive ? clear : close} size="compact" variant="quiet">
        {messages.common.cancel}
      </Button>
    ) : null;
  const details =
    isActive && isShowingDetails ? (
      <CardDetailsDialog
        cardId={activeCardId}
        onClose={() => setIsShowingDetails(false)}
        place={
          selectedAddress ? describeAddress(messages, binder, selectedAddress) : null
        }
      />
    ) : null;

  return (
    <Bar $isActive={isActive || isChoosing}>
      <p role="status">{instruction}</p>
      {cardButtons}
      {cancelButton}
      {details}
    </Bar>
  );
};
