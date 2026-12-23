import { messages } from '@i18n/messages';

interface ViewerSituation {
  readonly hasSelection: boolean;
  readonly isZoomed: boolean;
}

export const getViewerHint = ({ hasSelection, isZoomed }: ViewerSituation): string => {
  const { hint, selectedHint, selectedZoomedHint, zoomedHint } = messages.viewer;
  if (hasSelection) return isZoomed ? selectedZoomedHint : selectedHint;
  return isZoomed ? zoomedHint : hint;
};
