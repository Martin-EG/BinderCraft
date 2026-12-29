import type { Binder, PocketAddress } from '@bindercraft/domain';
import {
  findFace,
  getFaceGeometry,
  getPocketNumber,
  getTemplate,
} from '@bindercraft/domain';
import type { Messages } from '@i18n/types/messages';

export const describeAddress = (
  messages: Messages,
  binder: Binder,
  { faceId, position }: PocketAddress,
): string | null => {
  const page = findFace(binder, faceId);
  if (!page) return null;

  const { side } = page.face;
  const { geometry } = getTemplate(binder.templateKey, binder.templateVersion);
  const number = getPocketNumber(getFaceGeometry(geometry, side), position);
  return messages.workspace.pocketPlace(
    messages.workspace.face(page.leafIndex + 1, side),
    number,
  );
};
