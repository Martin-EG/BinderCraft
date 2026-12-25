import { createId } from '@bindercraft/shared/identity';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { usePickerTarget } from './usePickerTarget';

export const useCardPick = () => {
  const { close, isReplacing, target } = usePickerTarget();
  const execute = useWorkspaceStore((state) => state.execute);
  const openPicker = useWorkspaceStore((state) => state.openPicker);
  const select = useWorkspaceStore((state) => state.select);

  return (cardId: string) => {
    if (!target) {
      select({ kind: 'card', cardId });
      return;
    }
    execute({
      type: 'placeCard',
      address: target,
      cardId,
      placementId: createId(),
      replace: isReplacing,
    });
    if (isReplacing) close();
    else openPicker(target);
  };
};
