import type { RectMm, SizeMm } from '@bindercraft/geometry';

import type { LayerSettings } from '../types/layer';
import type { MaskSettings } from '../types/mask';
import { getLayerBounds } from './getLayerBounds';

interface MaskedBounds {
  readonly box: RectMm;
  readonly image: RectMm;
}

const placeImage = (start: number, box: number, image: number, share: number): number =>
  start - ((image - box) * share) / 100;

// The box is the visible area of the layer, and the image can be larger than it.
export const getMaskedBounds = (
  source: { readonly height: number; readonly width: number },
  artboard: SizeMm,
  layer: Pick<LayerSettings, 'scale' | 'x' | 'y'> & MaskSettings,
): MaskedBounds => {
  const full = getLayerBounds(source, artboard, layer);
  if (layer.mask === 'none') return { box: full, image: full };

  const side = Math.min(full.height, full.width);
  const { height, width } =
    layer.mask === 'rounded' ? full : { height: side, width: side };
  const box = {
    height,
    width,
    x: full.x + (full.width - width) / 2,
    y: full.y + (full.height - height) / 2,
  };
  const zoom = layer.maskZoom / 100;
  const image = { height: full.height * zoom, width: full.width * zoom };

  return {
    box,
    image: {
      ...image,
      x: placeImage(box.x, width, image.width, layer.maskX),
      y: placeImage(box.y, height, image.height, layer.maskY),
    },
  };
};
