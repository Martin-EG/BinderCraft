import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

import type { SavedDesign } from '../types/design';
import type { StudioState } from '../types/studio';
import { getDefaultSelection } from './getDefaultSelection';

interface StudioStateInput {
  readonly face: PageFace;
  readonly geometry: PocketGridGeometry;
  readonly saved: SavedDesign | null;
  readonly taken: readonly PocketPosition[];
}

export const createStudioState = ({
  face,
  geometry,
  saved,
  taken,
}: StudioStateInput): StudioState => {
  const layers = saved?.layers ?? [];
  return {
    gapMode: saved?.design.gapMode ?? 'compensated',
    layers,
    region: saved?.design.region ?? getDefaultSelection(face, geometry, taken),
    selectedId: layers.at(-1)?.id ?? null,
  };
};
