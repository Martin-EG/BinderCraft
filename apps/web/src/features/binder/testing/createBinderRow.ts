import type { Binder, PageFace } from '@bindercraft/domain';

const createFaceRow = ({ id, placements, side }: PageFace) => ({
  id,
  side,
  placements: placements.map(({ cardId, id: placementId, position }) => ({
    id: placementId,
    ...position,
    userCardId: cardId.startsWith('sample-') ? null : cardId,
    sampleCardKey: cardId.startsWith('sample-') ? cardId : null,
  })),
});

export const createBinderRow = ({ leaves, ...binder }: Binder) => ({
  ...binder,
  leaves: leaves
    .map(({ back, front, id }, sortOrder) => ({
      id,
      sortOrder,
      faces: [createFaceRow(back), createFaceRow(front)],
    }))
    .toReversed(),
});
