import { isSameAddress } from '../pockets/isSameAddress';
import type { Binder, PocketAddress, PocketPlacement } from '../types/binder';
import { findFace } from './findFace';

export const getPlacement = (
  binder: Binder,
  address: PocketAddress,
): PocketPlacement | null =>
  findFace(binder, address.faceId)?.face.placements.find(({ position }) =>
    isSameAddress({ faceId: address.faceId, position }, address),
  ) ?? null;
