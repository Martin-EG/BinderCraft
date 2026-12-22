import { getPlacement } from '../binder/getPlacement';
import { DomainError } from '../errors/DomainError';
import type { Binder, PocketAddress } from '../types/binder';
import { updateFace } from './updateFace';

export const removePlacement = (binder: Binder, address: PocketAddress): Binder => {
  const existing = getPlacement(binder, address);
  if (!existing) throw new DomainError('POCKET_EMPTY');

  return updateFace(binder, address.faceId, (placements) =>
    placements.filter(({ id }) => id !== existing.id),
  );
};
