import type { LayerPlacement } from '../types/framing';
import type { RectMm, SizeMm } from '../types/geometry';

export const getLayerRect = (
  source: { readonly width: number; readonly height: number },
  container: SizeMm,
  { centerX, centerY, scale }: LayerPlacement,
): RectMm => {
  if (!(source.width > 0 && source.height > 0 && scale > 0)) {
    throw new RangeError('Artwork layer has no area');
  }
  const cover = Math.max(
    container.width / source.width,
    container.height / source.height,
  );
  const width = source.width * cover * scale;
  const height = source.height * cover * scale;

  return {
    x: container.width * centerX - width / 2,
    y: container.height * centerY - height / 2,
    width,
    height,
  };
};
