import type { Binder, PageFace } from '@bindercraft/domain';
import { getFaceGeometry, getTemplate } from '@bindercraft/domain';
import type { PocketPosition } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { createStudioState } from '../data/createStudioState';
import { listEmptyPockets } from '../data/listEmptyPockets';
import type { SavedDesign } from '../types/design';
import { useLayerImages } from './useLayerImages';
import { useLayers } from './useLayers';
import { useStudioHistory } from './useStudioHistory';

interface StudioInput {
  readonly binder: Binder;
  readonly face: PageFace;
  readonly saved: SavedDesign | null;
  readonly taken: readonly PocketPosition[];
}

export const useStudio = ({ binder, face, saved, taken }: StudioInput) => {
  const template = getTemplate(binder.templateKey, binder.templateVersion);
  const geometry = getFaceGeometry(template.geometry, face.side);
  const { edit, retainedLayers, state, ...history } = useStudioHistory(() =>
    createStudioState({ face, geometry, saved, taken }),
  );
  const { gapMode, region } = state;
  const stack = useLayers(state, edit);
  const { error, load } = useLayerImages(stack.layers, stack.add, retainedLayers);

  return {
    addImage: load,
    gapMode,
    geometry,
    history,
    imageError: error,
    plan: createArtworkPlan({ face, gapMode, geometry, region }),
    region,
    selectEmptyPockets: () =>
      edit({ type: 'region', region: listEmptyPockets(face, geometry, taken) }),
    setGapMode: (value: GapMode) => edit({ type: 'gapMode', gapMode: value }),
    stack,
    togglePocket: (position: PocketPosition) => edit({ type: 'togglePocket', position }),
  };
};
