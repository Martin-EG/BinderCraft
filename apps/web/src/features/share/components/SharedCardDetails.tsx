import { CardDetailsDialog } from '@features/binder/components/workspace/CardDetailsDialog';
import { describeAddress } from '@features/binder/data/describeAddress';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

export const SharedCardDetails = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { clear, placedCardId, selectedAddress } = usePlacementSelection();

  if (!placedCardId || !selectedAddress) return null;
  return (
    <CardDetailsDialog
      cardId={placedCardId}
      onClose={clear}
      place={describeAddress(messages, binder, selectedAddress)}
    />
  );
};
