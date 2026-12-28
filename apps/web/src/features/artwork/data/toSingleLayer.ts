import type { SizeMm } from '@bindercraft/geometry';
import { getCoverRect } from '@bindercraft/geometry';
import { toArtworkFraming } from '@features/images/data/toArtworkFraming';

import type { FaceDesign } from '../types/design';
import type { DesignImageLayer } from '../types/layer';
import { NO_MASK } from './maskOptions';

export const toSingleLayer = (
  { assetId, framing, height, id, width }: FaceDesign,
  artboard: SizeMm,
): DesignImageLayer => {
  const rect = getCoverRect({ height, width }, artboard, toArtworkFraming(framing));

  return {
    ...NO_MASK,
    assetId,
    height,
    id,
    isLocked: false,
    isVisible: true,
    kind: 'image',
    name: '',
    opacity: 100,
    pockets: null,
    rotation: 0,
    scale: framing.zoom,
    width,
    x: ((rect.x + rect.width / 2) / artboard.width) * 100,
    y: ((rect.y + rect.height / 2) / artboard.height) * 100,
  };
};
