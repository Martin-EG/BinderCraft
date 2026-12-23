import type { PageFace } from '@bindercraft/domain';
import { isSameAddress, listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

export const getFilledPositions = (
  { id: faceId, placements }: PageFace,
  geometry: PocketGridGeometry,
  artworkRegions: readonly (readonly PocketPosition[])[],
): PocketPosition[] => {
  const filled = [
    ...placements.map(({ position }) => position),
    ...artworkRegions.flat(),
  ];
  return listPocketPositions(geometry).filter((position) =>
    filled.some((other) =>
      isSameAddress({ faceId, position }, { faceId, position: other }),
    ),
  );
};
