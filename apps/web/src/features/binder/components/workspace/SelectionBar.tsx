import { useState } from 'react';

import { useIsBelow } from '@bindercraft/shared/design';
import { Button } from '@bindercraft/shared/ui';
import { useCardName } from '@features/cards/hooks/useCardName';
import { useGroupSelection } from '@features/workspace/hooks/useGroupSelection';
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
  const { count, isGroup, page, selectPage, startGroup } = useGroupSelection();
  const getCardName = useCardName();
  const [isShowingDetails, setIsShowingDetails] = useState(false);
  const activeCardId = placedCardId ?? selectedCardId;
  const hasSelection = activeCardId !== null || isGroup;
  const { close, replace } = usePickerTarget();
  const targetLabel = useTargetLabel();
  const hasSheet = useIsBelow('desktop');
  const isChoosing = !hasSelection && !hasSheet && targetLabel !== null;

  const getInstruction = (): string | null => {
    if (isGroup && page) {
      const pageName = messages.workspace.face(page.leafIndex + 1, page.face.side);
      return messages.workspace.groupSelected(count, pageName);
    }
    if (activeCardId === null) return isChoosing ? targetLabel : null;
    const cardName = getCardName(activeCardId);
    return placedCardId
      ? messages.workspace.pocketSelected(cardName)
      : messages.workspace.cardSelected(cardName);
  };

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
  const cardButtons = activeCardId ? (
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
  // One element for both steps keeps the keyboard focus in place.
  const groupButton = page ? (
    <Button
      onClick={isGroup ? selectPage : startGroup}
      size="compact"
      variant="secondary"
    >
      {isGroup ? messages.workspace.selectPage : messages.workspace.selectMore}
    </Button>
  ) : null;
  const cancelButton =
    hasSelection || isChoosing ? (
      <Button onClick={hasSelection ? clear : close} size="compact" variant="quiet">
        {messages.common.cancel}
      </Button>
    ) : null;
  const details =
    activeCardId && isShowingDetails ? (
      <CardDetailsDialog
        cardId={activeCardId}
        onClose={() => setIsShowingDetails(false)}
        place={
          selectedAddress ? describeAddress(messages, binder, selectedAddress) : null
        }
      />
    ) : null;

  return (
    <Bar $isActive={hasSelection || isChoosing}>
      <p role="status">{getInstruction()}</p>
      {cardButtons}
      {groupButton}
      {cancelButton}
      {details}
    </Bar>
  );
};
