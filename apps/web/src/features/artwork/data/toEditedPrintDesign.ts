import type { CropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { EditedLayer } from '../types/layer';
import type { PrintDesign } from '../types/print';
import { listImageLayers } from './listImageLayers';

interface EditedDesign {
  readonly gapMode: GapMode;
  readonly layers: readonly EditedLayer[];
  readonly plan: CropPlan | null;
}

export const toEditedPrintDesign = ({
  gapMode,
  layers,
  plan,
}: EditedDesign): PrintDesign | null => {
  const visible = layers.filter(({ isVisible }) => isVisible);
  if (visible.length === 0 || !plan || plan.windows.length === 0) return null;

  return {
    gapMode,
    images: listImageLayers(visible).map((layer) => ({
      ...layer,
      height: layer.image.source.height,
      width: layer.image.source.width,
    })),
    // The editor still shows these images, so printing must not close them.
    openLayers: async () => ({ layers: visible, release: () => undefined }),
    plan,
  };
};
