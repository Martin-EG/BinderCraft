import type { Binder, PocketAddress } from '@bindercraft/domain';
import { getFaceGeometry, getPocketNumber, getTemplate } from '@bindercraft/domain';
import type { Messages } from '@i18n/types/messages';

export const describeAddress = (
  messages: Messages,
  binder: Binder,
  { faceId, position }: PocketAddress,
): string | null => {
  const leafIndex = binder.leaves.findIndex(
    ({ back, front }) => front.id === faceId || back.id === faceId,
  );
  const leaf = binder.leaves[leafIndex];
  if (!leaf) return null;

  const side = leaf.front.id === faceId ? 'front' : 'back';
  const { geometry } = getTemplate(binder.templateKey, binder.templateVersion);
  const number = getPocketNumber(getFaceGeometry(geometry, side), position);
  return messages.workspace.pocketPlace(
    messages.workspace.face(leafIndex + 1, side),
    number,
  );
};
