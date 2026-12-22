import { isSameAddress } from '../pockets/isSameAddress';
import type { Binder, PocketAddress, PocketPlacement } from '../types/binder';

export const getPlacement = (
  binder: Binder,
  address: PocketAddress,
): PocketPlacement | null => {
  const face = binder.leaves
    .flatMap(({ back, front }) => [front, back])
    .find(({ id }) => id === address.faceId);

  return (
    face?.placements.find(({ position }) =>
      isSameAddress({ faceId: face.id, position }, address),
    ) ?? null
  );
};
