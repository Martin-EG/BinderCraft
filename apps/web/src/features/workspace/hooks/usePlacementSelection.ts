import { getPlacement } from '@bindercraft/domain';

import { listSelectedAddresses } from '../data/listSelectedAddresses';
import { useWorkspaceStore } from '../data/workspaceStore';
import { useWorkspaceBinder } from './useWorkspaceBinder';

export const usePlacementSelection = () => {
  const { binder } = useWorkspaceBinder();
  const selection = useWorkspaceStore((state) => state.selection);
  const select = useWorkspaceStore((state) => state.select);
  const execute = useWorkspaceStore((state) => state.execute);
  const activatePocket = useWorkspaceStore((state) => state.activatePocket);

  const selectedAddress = selection?.kind === 'pocket' ? selection.address : null;
  const selectedCardId = selection?.kind === 'card' ? selection.cardId : null;
  const placedCardId = selectedAddress
    ? (getPlacement(binder, selectedAddress)?.cardId ?? null)
    : null;

  const removeSelected = () => {
    if (selectedAddress) execute({ type: 'removePlacement', address: selectedAddress });
  };

  return {
    activatePocket,
    clear: () => select(null),
    placedCardId,
    removeSelected,
    select,
    selectedAddress,
    selectedAddresses: listSelectedAddresses(selection),
    selectedCardId,
  };
};
