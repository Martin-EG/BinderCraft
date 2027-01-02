import type { CreateId, PageFace } from '../types/binder';

export const duplicateFace = (
  face: PageFace,
  createId: CreateId,
  id = createId(),
): PageFace => ({
  ...face,
  id,
  placements: face.placements.map((placement) => ({ ...placement, id: createId() })),
});
