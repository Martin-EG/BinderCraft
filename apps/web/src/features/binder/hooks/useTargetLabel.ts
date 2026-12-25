import { getFaceGeometry, getPocketNumber } from '@bindercraft/domain';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from './usePickerTarget';

export const useTargetLabel = (): string | null => {
  const messages = useMessages();
  const { template } = useWorkspaceBinder();
  const { pages } = usePageNavigation();
  const { target } = usePickerTarget();
  const face = pages.find((page) => page.face?.id === target?.faceId)?.face;
  if (!target || !face) return null;

  const geometry = getFaceGeometry(template.geometry, face.side);
  return messages.workspace.chooseCard(getPocketNumber(geometry, target.position));
};
