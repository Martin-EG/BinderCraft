import { DomainError } from '../errors/DomainError';
import type { Binder, PageFace, PocketPlacement } from '../types/binder';

export const updateFace = (
  binder: Binder,
  faceId: string,
  update: (placements: readonly PocketPlacement[]) => readonly PocketPlacement[],
): Binder => {
  const isTarget = ({ id }: PageFace): boolean => id === faceId;
  if (!binder.leaves.some(({ back, front }) => isTarget(front) || isTarget(back))) {
    throw new DomainError('FACE_NOT_FOUND');
  }

  const updateTarget = (face: PageFace): PageFace =>
    isTarget(face) ? { ...face, placements: update(face.placements) } : face;

  return {
    ...binder,
    leaves: binder.leaves.map((leaf) =>
      isTarget(leaf.front) || isTarget(leaf.back)
        ? { ...leaf, front: updateTarget(leaf.front), back: updateTarget(leaf.back) }
        : leaf,
    ),
  };
};
