export type MaskShape =
  'circle' | 'diamond' | 'heart' | 'hexagon' | 'none' | 'rounded' | 'square' | 'star';

export interface MaskSettings {
  readonly mask: MaskShape;
  readonly maskX: number;
  readonly maskY: number;
  readonly maskZoom: number;
}
