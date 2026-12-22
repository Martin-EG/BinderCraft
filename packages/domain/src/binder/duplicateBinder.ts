import type { Binder, CreateId, PageFace } from '../types/binder';
import { normalizeBinderName } from './normalizeBinderName';

export const duplicateBinder = (
  binder: Binder,
  name: string,
  createId: CreateId,
): Binder => {
  const duplicateFace = (face: PageFace): PageFace => ({
    ...face,
    id: createId(),
    placements: face.placements.map((placement) => ({ ...placement, id: createId() })),
  });

  return {
    ...binder,
    id: createId(),
    name: normalizeBinderName(name),
    revision: 0,
    leaves: binder.leaves.map((leaf) => ({
      id: createId(),
      front: duplicateFace(leaf.front),
      back: duplicateFace(leaf.back),
    })),
  };
};
