import type { BinderLeaf, CreateId, PageFace } from '../types/binder';

export const duplicateLeaf = (
  { back, front }: BinderLeaf,
  createId: CreateId,
): BinderLeaf => {
  const duplicateFace = (face: PageFace): PageFace => ({
    ...face,
    id: createId(),
    placements: face.placements.map((placement) => ({ ...placement, id: createId() })),
  });

  return { id: createId(), front: duplicateFace(front), back: duplicateFace(back) };
};
