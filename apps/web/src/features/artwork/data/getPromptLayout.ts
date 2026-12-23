import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber } from '@bindercraft/domain';
import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { mmToPixels } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';
import { standardInsertProfile } from '@bindercraft/print';

import type { PromptLayout } from '../types/artPrompt';
import { getArtworkPitch } from './getArtworkPitch';

interface PromptLayoutInput {
  readonly face: PageFace;
  readonly gapMode: GapMode;
  readonly geometry: PocketGridGeometry;
  readonly plan: CropPlan | null;
}

export const getPromptLayout = ({
  face,
  gapMode,
  geometry,
  plan,
}: PromptLayoutInput): PromptLayout | null => {
  const [reference] = plan?.windows ?? [];
  if (!plan || !reference) return null;
  const { ppi, trim } = standardInsertProfile;
  const pitch = getArtworkPitch(gapMode, geometry);

  const cards = face.placements.map(({ position }) => {
    const left =
      reference.originMm.x + (position.column - reference.position.column) * pitch.x;
    const top = reference.originMm.y + (position.row - reference.position.row) * pitch.y;
    return {
      pocket: getPocketNumber(geometry, position),
      left: mmToPixels(left, ppi),
      top: mmToPixels(top, ppi),
      right: mmToPixels(left + trim.width, ppi),
      bottom: mmToPixels(top + trim.height, ppi),
    };
  });

  return {
    ...plan.masterPixels,
    cards,
    inserts: plan.windows.map(({ pixels, position }) => ({
      pocket: getPocketNumber(geometry, position),
      ...pixels,
    })),
  };
};
