import type { PocketPosition } from '@bindercraft/geometry';

import type { FaceArtwork } from '../types/design';

export const findArtworkAt = (
  artworks: readonly FaceArtwork[],
  { column, row }: PocketPosition,
): FaceArtwork | null =>
  artworks.find(({ design }) =>
    design.region.some((position) => position.row === row && position.column === column),
  ) ?? null;
