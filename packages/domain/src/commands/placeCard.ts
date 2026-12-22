import { isPositionInGrid } from '@bindercraft/geometry';

import { getPlacement } from '../binder/getPlacement';
import { DomainError } from '../errors/DomainError';
import type { Binder } from '../types/binder';
import type { PlaceCardCommand } from '../types/command';
import type { BinderTemplate } from '../types/template';
import { updateFace } from './updateFace';

export const placeCard = (
  binder: Binder,
  template: BinderTemplate,
  { address, cardId, placementId, replace }: Omit<PlaceCardCommand, 'type'>,
): Binder => {
  const { faceId, position } = address;
  if (!isPositionInGrid(template.geometry, position)) {
    throw new DomainError('INVALID_POCKET');
  }
  const existing = getPlacement(binder, address);
  if (existing && !replace) throw new DomainError('POCKET_OCCUPIED');

  return updateFace(binder, faceId, (placements) => [
    ...placements.filter(({ id }) => id !== existing?.id),
    { id: placementId, type: 'card', position, cardId },
  ]);
};
