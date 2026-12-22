import { isPositionInGrid } from '@bindercraft/geometry';

import { getPlacement } from '../binder/getPlacement';
import { DomainError } from '../errors/DomainError';
import { isSameAddress } from '../pockets/isSameAddress';
import type { Binder, PocketAddress, PocketPlacement } from '../types/binder';
import type { MovePlacementCommand } from '../types/command';
import type { BinderTemplate } from '../types/template';
import { updateFace } from './updateFace';

const relocate = (
  binder: Binder,
  placement: PocketPlacement,
  { faceId, position }: PocketAddress,
): Binder =>
  updateFace(binder, faceId, (placements) => [...placements, { ...placement, position }]);

export const movePlacement = (
  binder: Binder,
  template: BinderTemplate,
  { from, swap, to }: Omit<MovePlacementCommand, 'type'>,
): Binder => {
  if (!isPositionInGrid(template.geometry, to.position)) {
    throw new DomainError('INVALID_POCKET');
  }
  const source = getPlacement(binder, from);
  if (!source) throw new DomainError('POCKET_EMPTY');
  if (isSameAddress(from, to)) return binder;

  const target = getPlacement(binder, to);
  if (target && !swap) throw new DomainError('POCKET_OCCUPIED');

  const withoutSource = updateFace(binder, from.faceId, (placements) =>
    placements.filter(({ id }) => id !== source.id),
  );
  if (!target) return relocate(withoutSource, source, to);

  const withoutBoth = updateFace(withoutSource, to.faceId, (placements) =>
    placements.filter(({ id }) => id !== target.id),
  );
  return relocate(relocate(withoutBoth, source, to), target, from);
};
