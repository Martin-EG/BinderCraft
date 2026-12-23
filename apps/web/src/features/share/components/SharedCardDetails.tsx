import { CardDetailsDialog } from '@features/binder/components/workspace/CardDetailsDialog';
import { describeAddress } from '@features/binder/data/describeAddress';
import { usePlacementSelection } from '@features/binder/hooks/usePlacementSelection';
import { useWorkspaceBinder } from '@features/binder/hooks/useWorkspaceBinder';

export const SharedCardDetails = () => {
  const { binder } = useWorkspaceBinder();
  const { clear, placedCardId, selectedAddress } = usePlacementSelection();

  if (!placedCardId || !selectedAddress) return null;
  return (
    <CardDetailsDialog
      cardId={placedCardId}
      onClose={clear}
      place={describeAddress(binder, selectedAddress)}
    />
  );
};
