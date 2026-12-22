import type { ArtworkFraming, CropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { ArtworkImage } from '../types/artwork';
import type { PrintDesign } from '../types/print';

interface EditedDesign {
  readonly framing: ArtworkFraming;
  readonly gapMode: GapMode;
  readonly image: ArtworkImage | null;
  readonly plan: CropPlan | null;
}

export const toEditedPrintDesign = ({
  framing,
  gapMode,
  image,
  plan,
}: EditedDesign): PrintDesign | null => {
  if (!image || !plan || plan.windows.length === 0) return null;
  const { source } = image;
  return {
    framing,
    gapMode,
    // The editor still shows this image, so printing must not close it.
    openSource: async () => ({ release: () => undefined, source }),
    plan,
    size: source,
  };
};
