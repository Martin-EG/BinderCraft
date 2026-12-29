import type { PlacementConflict } from '@features/workspace/types/workspace';
import type { Messages } from '@i18n/types/messages';

interface ConflictCopy {
  readonly confirm: string;
  readonly description: string;
  readonly title: string;
}

export const describeConflict = (
  { workspace }: Messages,
  conflict: PlacementConflict,
  getCardName: (cardId: string) => string,
): ConflictCopy => {
  if (conflict.kind === 'group') {
    return {
      confirm: workspace.swap,
      description: workspace.swapGroupDescription(
        conflict.movedCount,
        conflict.displacedCount,
      ),
      title: workspace.swapTitle,
    };
  }
  const incoming = getCardName(conflict.incomingCardId);
  const current = getCardName(conflict.currentCardId);
  return conflict.kind === 'replace'
    ? {
        confirm: workspace.replace,
        description: workspace.replaceDescription(incoming, current),
        title: workspace.replaceTitle,
      }
    : {
        confirm: workspace.swap,
        description: workspace.swapDescription(incoming, current),
        title: workspace.swapTitle,
      };
};
