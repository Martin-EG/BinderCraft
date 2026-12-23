import type { Messages } from '@i18n/types/messages';

interface ViewerSituation {
  readonly hasSelection: boolean;
  readonly isZoomed: boolean;
}

export const getViewerHint = (
  messages: Messages,
  { hasSelection, isZoomed }: ViewerSituation,
): string => {
  const { hint, selectedHint, selectedZoomedHint, zoomedHint } = messages.viewer;
  if (hasSelection) return isZoomed ? selectedZoomedHint : selectedHint;
  return isZoomed ? zoomedHint : hint;
};
