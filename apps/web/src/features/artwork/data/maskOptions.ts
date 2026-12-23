import type { MaskSettings, MaskShape } from '../types/mask';

export const maskShapes = [
  'none',
  'rounded',
  'square',
  'circle',
  'hexagon',
  'diamond',
  'star',
  'heart',
] as const satisfies readonly MaskShape[];

export const MAX_MASK_ZOOM = 400;
export const MIN_MASK_ZOOM = 100;

export const NO_MASK: MaskSettings = {
  mask: 'none',
  maskX: 50,
  maskY: 50,
  maskZoom: MIN_MASK_ZOOM,
};
