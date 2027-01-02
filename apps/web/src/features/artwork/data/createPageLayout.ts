import type { PageFace } from '@bindercraft/domain';
import {
  getFaceGeometry,
  getPocketNumber,
  isSameAddress,
  listPocketPositions,
} from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';

import type { PageLayout, PocketStatus } from '../types/reference';

interface ExportedInsert {
  readonly fileName: string;
  readonly position: PocketPosition;
}

export const createPageLayout = (
  geometry: PocketGridGeometry,
  face: PageFace,
  inserts: readonly ExportedInsert[],
): PageLayout => {
  const faceGeometry = getFaceGeometry(geometry, face.side);
  return {
    sizeMm: getFaceSize(faceGeometry),
    pockets: listPocketPositions(geometry).map((position) => {
      const isHere = (other: PocketPosition): boolean =>
        isSameAddress(
          { faceId: face.id, position },
          { faceId: face.id, position: other },
        );
      const isReserved = face.placements.some((card) => isHere(card.position));
      const insert = inserts.find((candidate) => isHere(candidate.position));
      const exported: PocketStatus = insert ? 'insert' : 'unused';
      return {
        areaMm: getPocketRect(faceGeometry, position),
        fileName: insert?.fileName ?? null,
        pocket: getPocketNumber(geometry, position),
        position,
        status: isReserved ? 'reserved' : exported,
      };
    }),
  };
};
